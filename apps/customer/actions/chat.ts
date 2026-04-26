"use server"

import { GoogleGenerativeAI } from "@google/generative-ai"
import prisma from "@yum-cart/database"
import { searchMenuItems } from "@/app/actions/search"
import { calculateDistance, estimateDeliveryTime } from "@yum-cart/lib"

import { auth } from "@yum-cart/auth"

import { cookies } from "next/headers"

export async function chatWithYumBot(message: string, history: any[] = [], cartContext?: { items: string[], total: number }) {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey || apiKey.trim() === "") {
        console.error("❌ Gemini API Key missing or empty. Please set GEMINI_API_KEY in your .env file.");
        return {
            ...fallbackChat(message),
            text: "⚠️ AI features are currently unavailable. The API key is missing. Please contact support or try keyword search like 'Idli' or 'Pizza'."
        }
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const session = await auth()
    const cookieStore = await cookies()
    const userLoc = cookieStore.get("user_location")?.value || "Unknown Location"
    const userCity = cookieStore.get("user_city_filter")?.value || "Unknown City"

    try {
        // Validated available model for this key: gemini-2.0-flash
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

        // 1. Fetch Context (Real-time DB data)
        const restaurants = await prisma.restaurant.findMany({
            include: { menu: true }
        })

        // Fetch user specific data if logged in
        let userContext = `User is guest. Location Lat/Lng: ${userLoc}. City Filter: ${userCity}.`

        if (session?.user?.email) {
            const user = await prisma.user.findUnique({
                where: { email: session.user.email },
                include: {
                    orders: {
                        take: 1,
                        orderBy: { createdAt: 'desc' },
                        include: { restaurant: true }
                    }
                }
            })
            if (user) {
                const lastOrder = user.orders[0]
                const status = lastOrder ? `${lastOrder.status} (Order #${lastOrder.id.slice(-4)} from ${lastOrder.restaurant.name})` : "No active orders"
                userContext = `User: ${user.name}. Wallet: ₹${user.walletBalance}. Last Order Status: ${status}. Location: ${user.address} (Lat/Lng: ${userLoc})`
            }
        }

        // Summarize context for the AI
        let contextText = `CURRENT STATE:\n${userContext}\n`

        if (cartContext && cartContext.items.length > 0) {
            contextText += `CART CONTENTS (${cartContext.items.length} items, Total: ₹${cartContext.total}):\n`
            cartContext.items.forEach(i => contextText += `- ${i}\n`)
        } else {
            contextText += `CART IS EMPTY.\n`
        }



        // ... imports

        contextText += "\nAVAILABLE RESTAURANTS:\n"

        // Parse User Lat/Lng
        let userLat: number | null = null
        let userLng: number | null = null
        if (userLoc && userLoc.includes(",")) {
            const [lat, lng] = userLoc.split(",").map(Number)
            if (!isNaN(lat) && !isNaN(lng)) {
                userLat = lat
                userLng = lng
            }
        }

        restaurants.forEach(r => {
            let locInfo = ""
            if (userLat && userLng) {
                const dist = calculateDistance(userLat, userLng, r.latitude, r.longitude)
                const eta = estimateDeliveryTime(dist)
                locInfo = `[Distance: ${dist} km, ETA: ${eta} mins]`
            } else {
                locInfo = `[Location: ${r.address}]`
            }

            contextText += `- ${r.name} (${r.cuisine}) ${locInfo}: ${r.description}. Rating: ${r.rating}.\n`
            r.menu.forEach(item => {
                contextText += `  * ${item.name} (${item.category}): ₹${item.price}\n`
            })
        })

        const systemPrompt = `
You are YumBot, the friendly and helpful AI assistant for YumCart, a food delivery app in India.
Your goal is to help users find food, manage their cart, and track orders.

SYSTEM CONTEXT:
${contextText}

INSTRUCTIONS:
1. Be concise, friendly, and use emojis. 🍔
2. CRITICAL: NEVER list food items as plain text. ALWAYS use the 'show_menu' tool to display a visual card of items.
   - If the user asks "Show me the menu" or "What do you suggest?", ONLY use the tool. Do not write a list.
   - Example response: "Here are some top picks for you! 😋" -> available_tools: [{"type": "show_menu", "items": ["Item1", "Item2"]}]

3. If the user wants to add something to cart, output:
   available_tools: [{"type": "add_to_cart", "items": ["exact_item_name"]}]

4. If the user asks to "checkout", "place order", or is ready to pay:
   available_tools: [{"type": "navigate", "path": "/checkout"}]

5. If the user asks to "clear cart" or "empty basket":
   available_tools: [{"type": "clear_cart"}]

6. If the user asks about their order status ("where is my food?", "status?"), check the "Last Order Status" in context and answer. If valid, you can offer to track it:
   available_tools: [{"type": "navigate", "path": "/profile/orders"}]

7. If the user asks "What's in my cart?", list the items from the CART CONTENTS section provided above.

8. If the user wants to navigate to a page (e.g., "go to my orders", "track order", "home", "profile"):
   available_tools: [{"type": "navigate", "path": "/profile/orders"}]

9. If the user asks about location or delivery area, use the Location info provided in context.

Current User Query: ${message}
`
        // Generate response
        let responseText: string
        try {
            const result = await model.generateContent(systemPrompt)
            responseText = result.response.text()
        } catch (apiError: unknown) {
            console.error("❌ Gemini API call failed:", apiError)
            throw apiError // Re-throw to be caught by outer catch block
        }

        // Parse for "available_tools" JSON block to handle UI actions
        let finalResponse = responseText
        let commands: any[] = []
        let recommendedItems: any[] = []

        // Regex strategies to find JSON blocks
        const strategies = [
            /available_tools:\s*(\[[\s\S]*?\])/,          // Standard prompt instruction (no ticks)
            /available_tools:\s*```json\n([\s\S]*?)\n```/, // With ticks and label
            /```json\n([\s\S]*?)\n```/,                   // Just markdown JSON block
            /```tool_code\n([\s\S]*?)\n```/,              // Custom tool code block
            /```\n([\s\S]*?)\n```/                        // Generic code block
        ]

        for (const regex of strategies) {
            const match = responseText.match(regex)
            if (match) {
                try {
                    const jsonString = match[1]
                    // Clean up potential trailing commas or formatting issues if needed
                    const parsed = JSON.parse(jsonString)

                    if (Array.isArray(parsed)) {
                        commands = parsed
                        // Remove the technical block from the user-facing text
                        finalResponse = finalResponse.replace(match[0], "").trim()
                        break // Found valid commands, stop searching
                    }
                } catch (e) {
                    console.error("Failed to parse AI tool block with regex:", regex, e)
                }
            }
        }

        // Secondary Step: If the AI mentions specific items, let's try to find them in DB to pass to UI
        const allItems = await prisma.menuItem.findMany({ include: { restaurant: true } })

        // 1. Resolve items explicitly requested via tools
        commands.forEach((cmd: any) => {
            if ((cmd.type === "add_to_cart" || cmd.type === "show_menu") && cmd.items && Array.isArray(cmd.items)) {

                // Process each requested item name individually to avoid cross-matching everything
                const itemsToAdd: any[] = []

                cmd.items.forEach((requestedName: string) => {
                    // 1. Try Strict Match First
                    let match = allItems.find(i => i.name.toLowerCase() === requestedName.toLowerCase())

                    // 2. Try Fuzzy Match if no strict match
                    if (!match) {
                        match = allItems.find(i => i.name.toLowerCase().includes(requestedName.toLowerCase()))
                    }

                    if (match) {
                        // Prevent adding the same exact item ID multiple times from this loop logic if redundant
                        if (!itemsToAdd.find(existing => existing.id === match!.id)) {
                            itemsToAdd.push(match)
                        }
                    }
                })

                cmd.data = itemsToAdd // Attach the resolved specific items

                // Add to recommended list for UI display
                itemsToAdd.forEach(item => {
                    if (!recommendedItems.find(existing => existing.id === item.id)) {
                        recommendedItems.push(item)
                    }
                })
            }
        })

        // 2. Fallback: Check for text mentions if no tool items found
        if (recommendedItems.length === 0) {
            const mentions = allItems.filter(i =>
                finalResponse.toLowerCase().includes(i.name.toLowerCase()) ||
                message.toLowerCase().includes(i.name.toLowerCase())
            )
            recommendedItems = mentions
        }

        // Dedup and limit
        recommendedItems = recommendedItems.slice(0, 4)

        return {
            text: finalResponse,
            items: recommendedItems,
            commands: commands, // Pass specialized commands to client
            sender: 'bot'
        }

    } catch (error: unknown) {
        console.error("❌ Gemini API Error:", error)

        // Provide more specific error messages
        let errorMessage = "I'm having trouble connecting to my brain. "

        if (error instanceof Error) {
            if (error.message.includes("API_KEY_INVALID") || error.message.includes("401")) {
                errorMessage += "The API key appears to be invalid. Please check your GEMINI_API_KEY in .env file."
            } else if (error.message.includes("QUOTA") || error.message.includes("429")) {
                errorMessage += "API quota exceeded. Please try again later."
            } else if (error.message.includes("MODEL_NOT_FOUND")) {
                errorMessage += "The AI model is not available. Please check the model name."
            } else {
                errorMessage += `Error: ${error.message}. Falling back to keyword search.`
            }
        } else {
            errorMessage += "An unknown error occurred. Falling back to keyword search."
        }

        // Try fallback first
        const fallbackResult = await fallbackChat(message)

        // If fallback found results, use them, otherwise show error
        if (fallbackResult.items && fallbackResult.items.length > 0) {
            return {
                ...fallbackResult,
                text: `${errorMessage} But I found these options for you:`
            }
        }

        return {
            text: errorMessage + " Try searching with keywords like 'Idli' or 'Pizza'.",
            items: [],
            commands: [],
            sender: 'bot'
        }
    }
}

async function fallbackChat(message: string) {
    // Original keyword logic as fallback
    const terms = message.toLowerCase().replace("i want", "").replace("find", "").trim()
    const results = await searchMenuItems(terms)

    if (results.length > 0) {
        return {
            text: `I found some options for you!`,
            items: results,
            sender: 'bot'
        }
    }

    return {
        text: "I'm having trouble connecting to my brain (API Key missing or Error). Currently only keyword search works. Try 'Idli' or 'Pizza'.",
        items: [],
        sender: 'bot'
    }
}
