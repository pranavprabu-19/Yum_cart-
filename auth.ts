import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { LoginSchema } from "@/lib/zod"
import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [
        Credentials({
            async authorize(credentials) {
                // Check if this is a WebAuthn login
                if (credentials?.tempToken) {
                    const token = credentials.tempToken as string

                    // Verify the token by checking the DB
                    const challengeRecord = await prisma.webAuthnChallenge.findUnique({
                        where: { tempToken: token },
                        include: { user: true }
                    })

                    console.log("[AUTH] DB Challenge Record found:", challengeRecord ? "YES" : "NO", challengeRecord?.userId)

                    if (challengeRecord && challengeRecord.user) {
                        // Invalidate token (consumed)
                        await prisma.webAuthnChallenge.delete({
                            where: { id: challengeRecord.id }
                        })
                        return challengeRecord.user
                    }
                    return null
                }

                const validatedFields = LoginSchema.safeParse(credentials)

                if (validatedFields.success) {
                    const { email, password } = validatedFields.data

                    const user = await prisma.user.findUnique({
                        where: { email },
                    })

                    if (!user || !user.password) return null

                    const passwordsMatch = await bcrypt.compare(password, user.password)

                    if (passwordsMatch) return user
                }

                return null
            },
        }),
    ],
    pages: {
        signIn: "/login",
    },
    callbacks: {
        async session({ session, token }) {
            if (token.sub && session.user) {
                session.user.id = token.sub
            }
            // We can add role to session here if needed
            return session
        },
        async jwt({ token }) {
            return token
        },
    },
    events: {
        async signIn({ user }) {
            if (user.email) {
                const { sendLoginNotification } = await import("@/lib/email")
                await sendLoginNotification(user.email, user.name || "User")
            }
        }
    },
    session: { strategy: "jwt" },
})
