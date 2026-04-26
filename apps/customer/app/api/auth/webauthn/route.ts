import { NextRequest, NextResponse } from "next/server"
import {
    generateRegistrationOptions,
    verifyRegistrationResponse,
    generateAuthenticationOptions,
    verifyAuthenticationResponse,
} from "@simplewebauthn/server"
import type { AuthenticatorTransport } from "@simplewebauthn/types"
import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"

const RP_NAME = "YumCart Food Delivery"

// Determine RP_ID and ORIGIN based on environment
const RP_ID = "localhost"

// For development, accept any localhost port
const getAllowedOrigins = () => {
    if (process.env.NODE_ENV === "development") {
        return [
            "http://localhost:3000",
            "http://localhost:3001",
            "http://localhost:3002",
            "http://localhost:3003",
        ]
    }
    return [process.env.NEXT_PUBLIC_URL || "http://localhost:3000"]
}

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const action = searchParams.get("action")

        // ------------------------------------------------------------------
        // REGISTER OPTIONS
        // ------------------------------------------------------------------
        if (action === "register-options") {
            const session = await auth()
            if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

            const user = await prisma.user.findUnique({
                where: { email: session.user.email },
                include: { authenticators: true }
            })

            if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

            const options = await generateRegistrationOptions({
                rpName: RP_NAME,
                rpID: RP_ID,
                userID: user.id,
                userName: user.email,
                attestationType: "none",
                excludeCredentials: user.authenticators.map((authenticator: any) => ({
                    id: new Uint8Array(Buffer.from(authenticator.credentialID, 'base64url')),
                    type: "public-key",
                    transports: authenticator.transports ? (JSON.parse(authenticator.transports) as AuthenticatorTransport[]) : undefined,
                })),
                authenticatorSelection: {
                    residentKey: "preferred",
                    userVerification: "preferred",
                    authenticatorAttachment: "platform",
                },
            })

            // Store challenge in DB
            await prisma.webAuthnChallenge.upsert({
                where: { userId: user.id },
                create: { userId: user.id, challenge: options.challenge },
                update: { challenge: options.challenge }
            })

            return NextResponse.json(options)
        }

        // ------------------------------------------------------------------
        // LOGIN OPTIONS
        // ------------------------------------------------------------------
        if (action === "login-options") {
            const email = searchParams.get("email")

            if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 })

            const user = await prisma.user.findUnique({
                where: { email },
                include: { authenticators: true }
            })

            if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

            const options = await generateAuthenticationOptions({
                rpID: RP_ID,
                allowCredentials: user.authenticators.map(authenticator => ({
                    id: new Uint8Array(Buffer.from(authenticator.credentialID, 'base64url')),
                    type: "public-key",
                    transports: authenticator.transports ? (JSON.parse(authenticator.transports) as AuthenticatorTransport[]) : undefined,
                })),
                userVerification: "preferred",
            })

            // Store challenge in DB
            await prisma.webAuthnChallenge.upsert({
                where: { userId: user.id },
                create: { userId: user.id, challenge: options.challenge },
                update: { challenge: options.challenge }
            })

            return NextResponse.json(options)
        }

        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    } catch (error: any) {
        console.error("WebAuthn API Error:", error)
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const action = searchParams.get("action")

        // ------------------------------------------------------------------
        // REGISTER VERIFY
        // ------------------------------------------------------------------
        if (action === "register-verify") {
            const session = await auth()
            if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

            const user = await prisma.user.findUnique({ where: { email: session.user.email } })
            if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

            // Get challenge from DB
            const challengeRecord = await prisma.webAuthnChallenge.findUnique({ where: { userId: user.id } })

            if (!challengeRecord || !challengeRecord.challenge) {
                return NextResponse.json({ error: "Challenge expired or not found" }, { status: 400 })
            }

            const body = await request.json()

            let verification
            try {
                verification = await verifyRegistrationResponse({
                    response: body,
                    expectedChallenge: challengeRecord.challenge,
                    expectedOrigin: getAllowedOrigins(),
                    expectedRPID: RP_ID,
                })
            } catch (error) {
                console.error("Registration verification error:", error)
                return NextResponse.json({ error: "Verification failed" }, { status: 400 })
            }

            const { verified, registrationInfo } = verification

            if (verified && registrationInfo) {
                const { credentialPublicKey, credentialID, counter, credentialDeviceType, credentialBackedUp } = registrationInfo

                await prisma.authenticator.create({
                    data: {
                        credentialID: Buffer.from(credentialID).toString("base64url"),
                        userId: user.id,
                        providerAccountId: Buffer.from(credentialID).toString("base64url"),
                        credentialPublicKey: Buffer.from(credentialPublicKey).toString("base64"),
                        counter,
                        credentialDeviceType,
                        credentialBackedUp,
                        transports: JSON.stringify(body.response.transports),
                    }
                })

                // Clear challenge
                await prisma.webAuthnChallenge.update({
                    where: { userId: user.id },
                    data: { challenge: null }
                })

                return NextResponse.json({ verified: true })
            }
        }

        // ------------------------------------------------------------------
        // LOGIN VERIFY
        // ------------------------------------------------------------------
        if (action === "login-verify") {
            const email = searchParams.get("email")
            if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 })

            const user = await prisma.user.findUnique({
                where: { email },
                include: { authenticators: true }
            })

            if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

            // Get challenge from DB
            const challengeRecord = await prisma.webAuthnChallenge.findUnique({ where: { userId: user.id } })

            if (!challengeRecord || !challengeRecord.challenge) {
                return NextResponse.json({ error: "Challenge expired or not found" }, { status: 400 })
            }

            const body = await request.json()

            // Find the authenticator used
            const authenticator = user.authenticators.find((auth: any) => auth.credentialID === body.id)
            if (!authenticator) return NextResponse.json({ error: "Authenticator not registered" }, { status: 400 })

            let verification
            try {
                verification = await verifyAuthenticationResponse({
                    response: body,
                    expectedChallenge: challengeRecord.challenge,
                    expectedOrigin: getAllowedOrigins(),
                    expectedRPID: RP_ID,
                    authenticator: {
                        credentialPublicKey: Buffer.from(authenticator.credentialPublicKey, "base64"),
                        credentialID: Buffer.from(authenticator.credentialID, "base64url"),
                        counter: authenticator.counter,
                        transports: authenticator.transports ? JSON.parse(authenticator.transports) : undefined,
                    },
                })
            } catch (error) {
                console.error("Authentication verification error:", error)
                return NextResponse.json({ error: "Verification failed. Please try again." }, { status: 400 })
            }

            const { verified, authenticationInfo } = verification

            if (verified) {
                // Update counter
                await prisma.authenticator.update({
                    where: { credentialID: authenticator.credentialID },
                    data: { counter: authenticationInfo.newCounter }
                })

                // Generate a temporary token for Auth.js to consume
                const tempToken = crypto.randomUUID()

                // Save token to DB for auth.ts to find, AND clear the challenge
                await prisma.webAuthnChallenge.update({
                    where: { userId: user.id },
                    data: {
                        tempToken,
                        challenge: null
                    }
                })

                console.log("[API] Saved tempToken to DB:", tempToken)

                return NextResponse.json({ verified: true, tempToken })
            }
        }

        return NextResponse.json({ error: "Verification failed" }, { status: 400 })
    } catch (error: any) {
        console.error("WebAuthn API POST Error:", error)
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 })
    }
}
