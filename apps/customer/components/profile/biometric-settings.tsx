"use client"

import { useState } from "react"
import { startRegistration } from "@simplewebauthn/browser"
import { Button } from "@/components/ui/button"
import { Fingerprint, Loader2, Check } from "lucide-react"

export default function BiometricSettings() {
    const [loading, setLoading] = useState(false)
    const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
    const [message, setMessage] = useState("")

    const registerPasskey = async () => {
        setLoading(true)
        setStatus("idle")
        setMessage("")

        try {
            // 1. Get options from server
            const resp = await fetch("/api/auth/webauthn?action=register-options")
            if (resp.status === 401) {
                throw new Error("You must be logged in to register a passkey.")
            }
            if (!resp.ok) {
                const text = await resp.text()
                try {
                    const json = JSON.parse(text)
                    throw new Error(json.error || `Server error: ${resp.status}`)
                } catch (e) {
                    throw new Error(`Server error (${resp.status}): ${text.substring(0, 100)}`)
                }
            }
            const options = await resp.json()

            if (options.error) throw new Error(options.error)

            // 2. Browser biometric prompt
            const attResp = await startRegistration(options)

            // 3. Send to server for verification
            const verifyResp = await fetch("/api/auth/webauthn?action=register-verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(attResp),
            })

            const verifyData = await verifyResp.json()

            if (verifyData.verified) {
                setStatus("success")
                setMessage("Device registered successfully! You can now use FaceID/TouchID to login.")
            } else {
                throw new Error(verifyData.error || "Registration failed")
            }
        } catch (err: any) {
            // Check for duplicate registration (InvalidStateError)
            if (err.name === "InvalidStateError" || err.message?.includes("previously registered")) {
                setStatus("success")
                setMessage("This device is already registered! You can use it to login.")
            } else {
                console.error(err)
                setStatus("error")
                setMessage(err.message || "Failed to register passkey")
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                        <Fingerprint className="h-5 w-5 text-purple-600" />
                        Biometric Login
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Use FaceID or TouchID to sign in securely without a password.
                    </p>
                </div>
                <Button
                    onClick={registerPasskey}
                    disabled={loading || status === "success"}
                    variant={status === "success" ? "secondary" : "default"}
                    className={status === "success" ? "bg-green-100 text-green-700 hover:bg-green-200" : ""}
                >
                    {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : status === "success" ? (
                        <Check className="h-4 w-4 mr-2" />
                    ) : (
                        <Fingerprint className="h-4 w-4 mr-2" />
                    )}
                    {status === "success" ? "Registered" : "Register New Device"}
                </Button>
            </div>
            {message && (
                <p className={`mt-4 text-sm ${status === "success" ? "text-green-600" : "text-red-500"}`}>
                    {message}
                </p>
            )}
        </div>
    )
}
