"use client"

import { useState } from "react"
import { startAuthentication } from "@simplewebauthn/browser"
import { Button } from "@/components/ui/button"
import { Fingerprint, Loader2, Mail, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"

export default function BiometricLogin() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [showEmailInput, setShowEmailInput] = useState(false)
    const [email, setEmail] = useState("")
    const router = useRouter()

    const handleLogin = async () => {
        if (!showEmailInput) {
            setShowEmailInput(true)
            return
        }

        if (!email || !email.includes("@")) {
            setError("Please enter a valid email")
            return
        }

        setLoading(true)
        setError(null)

        try {

            // 1. Get options from server
            const resp = await fetch(`/api/auth/webauthn?action=login-options&email=${encodeURIComponent(email)}`)
            const options = await resp.json()

            if (options.error) {
                throw new Error(options.error)
            }

            // 2. Pass options to browser (FaceID/TouchID prompt)
            const asseResp = await startAuthentication(options)

            // 3. Send response to server for verification
            const verifyResp = await fetch(`/api/auth/webauthn?action=login-verify&email=${encodeURIComponent(email)}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(asseResp),
            })

            const verifyData = await verifyResp.json()

            if (verifyData.verified && verifyData.tempToken) {
                // 4. Verification successful, use tempToken to sign in via NextAuth
                const result = await signIn("credentials", {
                    tempToken: verifyData.tempToken,
                    redirect: false,
                })

                if (result?.error) {
                    setError("Login failed after biometric verification.")
                } else {
                    router.push("/")
                    router.refresh()
                }
            } else {
                setError(verifyData.error || "Verification failed")
            }

        } catch (err: any) {
            console.error(err)
            // Handle specific WebAuthn errors
            if (err.name === "NotAllowedError") {
                setError("Passkey authentication was canceled or timed out. Please try again.")
            } else if (err.name === "NotSupportedError") {
                setError("Passkeys are not supported on this device/browser.")
            } else if (err.message?.includes("No passkey") || err.message?.includes("not found")) {
                setError("No passkey found for this email. Please sign in with password first, then set up a passkey.")
            } else {
                setError(err.message || "Something went wrong. Try signing in with password instead.")
            }
        } finally {
            setLoading(false)
        }
    }

    const handleCancel = () => {
        setShowEmailInput(false)
        setEmail("")
        setError(null)
    }

    return (
        <div className="w-full">
            {showEmailInput ? (
                <div className="space-y-3">
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            className="w-full h-11 pl-10 pr-10 border border-gray-200 dark:border-gray-800 rounded-md bg-white dark:bg-gray-950 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            autoFocus
                            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                        />
                        <button
                            onClick={handleCancel}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                    <Button
                        className="w-full h-11"
                        onClick={handleLogin}
                        disabled={loading}
                    >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Fingerprint className="h-4 w-4 mr-2" />}
                        Continue with Passkey
                    </Button>
                </div>
            ) : (
                <Button
                    variant="outline"
                    className="w-full h-11 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
                    onClick={handleLogin}
                    disabled={loading}
                >
                    <Fingerprint className="h-4 w-4 mr-2 text-primary" />
                    Sign in with Passkey
                </Button>
            )}
            {error && <p className="text-xs text-red-500 mt-2 text-center">{error}</p>}
        </div>
    )
}
