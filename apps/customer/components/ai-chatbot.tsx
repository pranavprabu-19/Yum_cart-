"use client"

import { useState, useRef, useEffect } from "react"
import { MessageCircle, X, Send, ShoppingBag, Loader2 } from "lucide-react"
import ReactMarkdown from 'react-markdown'
import VoiceSearch from "./voice-search"
import { useCart } from "./providers"
import Image from "next/image"
import { chatWithYumBot } from "@/actions/chat"
import { useRouter } from "next/navigation"

type Message = {
    id: string
    text: string
    sender: 'user' | 'bot'
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    items?: any[]
    isAction?: boolean
}

export default function AiChatbot() {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<Message[]>([
        { id: 'init', text: "Hi! I'm YumBot. I can help you find food and add it to your cart. Try saying 'I want a burger'!", sender: 'bot' }
    ])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const { addToCart: addItem, cartItems: items, cartTotal: total, clearCart } = useCart()

    const router = useRouter()

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const processCommand = async (text: string) => {
        setIsLoading(true)
        try {
            // Prepare context for AI
            const cartContext = {
                items: items.map(i => `${i.quantity}x ${i.name} (${i.restaurantId})`),
                total: total
            }

            // Call Server Action with context
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const response = await chatWithYumBot(text, messages, cartContext) as any

            // Handle Server Commands
            if (response.commands && response.commands.length > 0) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                response.commands.forEach((cmd: any) => {
                    if (cmd.type === 'navigate' && cmd.path) {
                        router.push(cmd.path)
                        // Add a system message confirming nav
                        setMessages(prev => [...prev, {
                            id: `${Date.now()}-${Math.random()}`,
                            text: `Navigating to ${cmd.path}...`,
                            sender: 'bot'
                        }])
                    }

                    if (cmd.type === 'add_to_cart' && cmd.data && Array.isArray(cmd.data)) {
                        const addedNames: string[] = []
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        cmd.data.forEach((item: any) => {
                            addItem(item)
                            addedNames.push(item.name)
                        })
                        if (addedNames.length > 0) {
                            setMessages(prev => [...prev, {
                                id: `${Date.now()}-${Math.random()}`,
                                text: `✅ Added ${addedNames.join(", ")} to your cart!`,
                                sender: 'bot'
                            }])
                        }
                    }
                    if (cmd.type === 'clear_cart') {
                        clearCart()
                        setMessages(prev => [...prev, {
                            id: `${Date.now()}-${Math.random()}`,
                            text: `🗑️ Cart cleared.`,
                            sender: 'bot'
                        }])
                    }
                })
            }

            setMessages(prev => [...prev, {
                id: `${Date.now()}-${Math.random()}`,
                text: response.text,
                sender: 'bot',
                items: response.items
            }])
        } catch (err) {
            console.error(err)
            setMessages(prev => [...prev, { id: `${Date.now()}-${Math.random()}`, text: "Sorry, I encountered an error. Please try again.", sender: 'bot' }])
        } finally {
            setIsLoading(false)
        }
    }

    const handleSend = async () => {
        if (!input.trim()) return

        const userMsg = input
        setMessages(prev => [...prev, { id: `${Date.now()}-${Math.random()}`, text: userMsg, sender: 'user' }])
        setInput("")

        await processCommand(userMsg)
    }

    const handleVoiceResult = (text: string) => {
        setMessages(prev => [...prev, { id: `${Date.now()}-${Math.random()}`, text: text, sender: 'user' }])
        processCommand(text)
    }

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 bg-gradient-to-r from-orange-600 to-red-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all z-50 flex items-center justify-center"
            >
                {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
            </button>

            {isOpen && (
                <div className="fixed bottom-24 right-6 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 flex flex-col h-[500px] animate-in slide-in-from-bottom-10 fade-in duration-300">
                    <div className="bg-gradient-to-r from-orange-600 to-red-600 p-4 text-white font-bold flex items-center justify-between shadow-md">
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <div className="w-2 h-2 rounded-full bg-green-400 absolute top-0 right-0 animate-pulse"></div>
                                <MessageCircle className="h-5 w-5" />
                            </div>
                            <span>YumBot AI</span>
                        </div>
                        <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Beta</span>
                    </div>

                    <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50/50">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm ${msg.sender === 'user'
                                    ? 'bg-orange-600 text-white rounded-tr-none'
                                    : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'
                                    }`}>
                                    <div className="prose prose-sm max-w-none dark:prose-invert">
                                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                                    </div>
                                </div>

                                {msg.items && (
                                    <div className="mt-2 w-full space-y-2">
                                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                        {msg.items.map((item: any) => (
                                            <div key={item.id} className="bg-white p-2 rounded-lg border border-gray-100 shadow-sm flex gap-3 items-center hover:shadow-md transition-shadow">
                                                <div className="relative h-12 w-12 rounded-md overflow-hidden flex-shrink-0 bg-gray-100">
                                                    <Image src={item.image || "/placeholder.jpg"} alt={item.name} fill className="object-cover" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-xs truncate">{item.name}</h4>
                                                    <p className="text-xs text-gray-500 truncate">{item.restaurant?.name}</p>
                                                    <p className="font-bold text-orange-600 text-xs">₹{item.price}</p>
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        addItem(item)
                                                        setMessages(prev => [...prev, { id: Date.now().toString(), text: `Added ${item.name}!`, sender: 'bot' }])
                                                    }}
                                                    className="bg-orange-100 text-orange-700 p-2 rounded-full hover:bg-orange-200 transition-colors"
                                                >
                                                    <ShoppingBag className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm">
                                    <Loader2 className="h-4 w-4 animate-spin text-orange-600" />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-3 bg-white border-t flex gap-2 items-center">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="I want pizza..."
                                className="w-full bg-gray-100 rounded-full pl-4 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 transition-all"
                            />
                            <div className="absolute right-2 top-1.5">
                                <VoiceSearch onSearch={handleVoiceResult} />
                            </div>
                        </div>
                        <button
                            onClick={handleSend}
                            disabled={!input.trim()}
                            className="bg-orange-600 text-white p-2.5 rounded-full hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Send className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}
