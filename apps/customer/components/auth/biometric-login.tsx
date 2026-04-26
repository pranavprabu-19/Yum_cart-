"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Fingerprint, Loader2 } from "lucide-react"
import { startAuthentication } from "@simplewebauthn/browser"
import { signIn } from "next-auth/react"
import { Input } from "@/components/ui/input"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"

export default function BiometricLogin() {
    const [isAvailable, setIsAvailable] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [showEmailPrompt, setShowEmailPrompt] = useState(false)
    const [email, setEmail] = useState("")
    const [error, setError] = useState("")

    useEffect(() => {
        // Check if WebAuthn is supported
        if (typeof window !== 'undefined' && window.PublicKeyCredential) {
            startAuthentication // Ensure imports are working, dummy check
            setIsAvailable(true)
        }
    }, [])

    const handleLoginClick = () => {
        // Try to find email in the main form first (hacky but convenient for UX)
        const emailInput = document.querySelector('input[name="email"]') as HTMLInputElement
        if (emailInput && emailInput.value) {
            initiateBiometricLogin(emailInput.value)
        } else {
            setShowEmailPrompt(true)
        }
    }

    const initiateBiometricLogin = async (userEmail: string) => {
        setIsLoading(true)
        setError("")
        try {
            // 1. Get Authentication Options
            const optsRes = await fetch(`/api/auth/webauthn?action=login-options&email=${encodeURIComponent(userEmail)}`)
            const opts = await optsRes.json()

            if (opts.error) {
                if (opts.error === "User not found") {
                    throw new Error("We couldn't find an account with that email. Please check your email or sign up.")
                }
                throw new Error(opts.error)
            }

            // 2. Start Authentication
            const asseResp = await startAuthentication(opts)

            // 3. Verify Authentication
            const verifyRes = await fetch(`/api/auth/webauthn?action=login-verify&email=${encodeURIComponent(userEmail)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(asseResp),
            })

            const verifyData = await verifyRes.json()

            if (verifyData.verified && verifyData.tempToken) {
                // 4. Sign In via NextAuth Credentials
                const result = await signIn("credentials", {
                    tempToken: verifyData.tempToken,
                    redirect: false,
                })

                if (result?.error) {
                    throw new Error("Failed to create session")
                } else {
                    // Success! Redirect to home page
                    window.location.href = "/"
                }
            } else {
                throw new Error(verifyData.error || "Verification failed")
            }

        } catch (err: any) {
            console.error("Biometric Login Error:", err)

            // Handle specific WebAuthn errors
            if (err.name === "NotAllowedError") {
                setError("Login cancelled or timed out.")
            } else if (err.message && err.message.includes("Authenticator not registered")) {
                setError("No passkey found for this account. Please go to Profile Settings > Security to register this device.")
            } else {
                setError(err.message || "Something went wrong")
            }
        } finally {
            setIsLoading(false)
            setShowEmailPrompt(false)
        }
    }

    if (!isAvailable) return null

    return (
        <>
            <Button
                variant="outline"
                type="button"
                className="w-full flex items-center justify-center gap-2 py-6 border-2 border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                onClick={handleLoginClick}
                disabled={isLoading}
            >
                {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin text-orange-600" />
                ) : (
                    <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-full">
                        <Fingerprint className="h-5 w-5 text-orange-600 dark:text-orange-500" />
                    </div>
                )}
                <span className="font-semibold text-gray-700 dark:text-gray-300">
                    {isLoading ? "Verifying..." : "Sign in with Passkey"}
                </span>
            </Button>
            {error && <p className="text-xs text-red-500 text-center mt-2">{error}</p>}

            <Dialog open={showEmailPrompt} onOpenChange={setShowEmailPrompt}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Enter your Email</DialogTitle>
                        <DialogDescription>
                            We need your email to look up your Passkey.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Input
                            placeholder="name@example.com"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowEmailPrompt(false)}>Cancel</Button>
                        <Button
                            className="bg-orange-600 text-white hover:bg-orange-700"
                            onClick={() => initiateBiometricLogin(email)}
                            disabled={!email}
                        >
                            Continue
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}
