"use server"

import jwt from "jsonwebtoken"
import prisma from "@yum-cart/database"

export async function createGoogleWalletPass(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    })

    if (!user) {
        throw new Error("User not found")
    }

    const serviceAccountEmail = process.env.GOOGLE_WALLET_CLIENT_EMAIL
    const privateKey = process.env.GOOGLE_WALLET_PRIVATE_KEY

    if (!serviceAccountEmail || !privateKey) {
        console.error("Google Wallet credentials missing")
        return { error: "Wallet configuration missing" }
    }

    // Issuer ID is usually extracted from the service account email or defined separately
    // The 'iss' in the JWT claim should be the Service Account Email.
    // However, the Google Wallet Issuer ID is separate.
    // The payload provided by the user shows 'iss' as the service account email.

    // Define the Loyalty Class (This should essentially be static or created once via API, 
    // but here we just reference it. user's payload has 'classId': '2956054058108947698.LoyaltyClassPython10')
    // We will assume the Class ID is configured in ENV or uses a standard format.
    const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID || "2956054058108947698"
    const classId = `${issuerId}.YumCartLoyalty`
    const objectId = `${issuerId}.User-${user.id}`

    // Construct the JWT Payload
    const claims = {
        iss: serviceAccountEmail,
        aud: "google",
        typ: "savetowallet",
        origins: ["http://localhost:3000", "https://yum-cart.vercel.app"], // Allow our origins
        iat: Math.floor(Date.now() / 1000),
        payload: {
            loyaltyObjects: [{
                id: objectId,
                classId: classId,
                accountId: user.id,
                accountName: user.name,
                state: "active",
                version: 1,
                barcode: {
                    type: "qrCode",
                    value: user.id, // Use User ID as barcode value
                    alternateText: user.id.slice(-8).toUpperCase()
                },
                loyaltyPoints: {
                    balance: {
                        string: Math.floor(user.walletBalance || 0).toString()
                    },
                    label: "Points"
                },
                infoModuleData: {
                    labelValueRows: [
                        {
                            columns: [
                                { label: "Member Name", value: user.name || "Valued Member" },
                                { label: "Membership #", value: user.id.slice(-8).toUpperCase() }
                            ]
                        }
                    ],
                    showLastUpdateTime: true
                },
                linksModuleData: {
                    uris: [
                        {
                            kind: "walletobjects#uri",
                            uri: "http://localhost:3000/profile", // TODO: Update with real domain
                            description: "My YumCart Account"
                        }
                    ]
                },
                textModulesData: [
                    {
                        header: "YumCart Rewards",
                        body: `You have ₹${user.walletBalance} in your wallet.`
                    }
                ]
            }]
        }
    }

    // Sign the JWT
    try {
        const token = jwt.sign(claims, privateKey, { algorithm: "RS256" })
        const saveUrl = `https://pay.google.com/gp/v/save/${token}`
        return { url: saveUrl }
    } catch (err) {
        console.error("Error signing wallet pass:", err)
        return { error: "Failed to create wallet pass" }
    }
}
