"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Shield, Mail, Lock, Key, Eye, EyeOff, AlertCircle, Loader2, ArrowRight, CheckCircle, UserPlus, LogIn, Fingerprint, X } from "lucide-react"
import { signIn } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { startAuthentication } from "@simplewebauthn/browser"

type TabType = "signin" | "setup"

export default function AdminLoginPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const callbackUrl = searchParams.get("callbackUrl") || "/admin"
    const initialTab = searchParams.get("tab") as TabType || "signin"

    // Shared state
    const [activeTab, setActiveTab] = useState<TabType>(initialTab)
    const [email, setEmail] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    // Sign In specific state
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)

    // Setup specific state
    const [setupKey, setSetupKey] = useState("")
    const [setupSuccess, setSetupSuccess] = useState(false)

    // Biometric state
    const [biometricLoading, setBiometricLoading] = useState(false)
    const [showBiometricEmail, setShowBiometricEmail] = useState(false)
    const [biometricEmail, setBiometricEmail] = useState("")

    // Clear errors when switching tabs
    useEffect(() => {
        setError("")
    }, [activeTab])

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError("")

        try {
            // First, check if user has admin role
            const checkResponse = await fetch("/api/admin/verify-role", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email })
            })

            const checkData = await checkResponse.json()

            if (!checkResponse.ok) {
                throw new Error(checkData.error || "Failed to verify credentials")
            }

            if (!checkData.isAdmin) {
                throw new Error("Access denied. This account does not have admin privileges.")
            }

            // If admin, proceed with sign in
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false
            })

            if (result?.error) {
                throw new Error("Invalid email or password")
            }

            // Success - redirect to admin dashboard
            router.push(callbackUrl)
            router.refresh()

        } catch (err: any) {
            setError(err.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    const handleSetup = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError("")

        try {
            const response = await fetch("/api/admin/make-admin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, setupKey })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Failed to setup admin")
            }

            setSetupSuccess(true)

            // Auto-switch to sign in tab after 2 seconds
            setTimeout(() => {
                setSetupSuccess(false)
                setActiveTab("signin")
                setSetupKey("")
            }, 2000)

        } catch (err: any) {
            setError(err.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    const handleBiometricLogin = async () => {
        if (!showBiometricEmail) {
            setShowBiometricEmail(true)
            return
        }

        if (!biometricEmail || !biometricEmail.includes("@")) {
            setError("Please enter a valid email")
            return
        }

        setBiometricLoading(true)
        setError("")

        try {
            // First verify this user is an admin
            const checkResponse = await fetch("/api/admin/verify-role", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: biometricEmail })
            })

            const checkData = await checkResponse.json()

            if (!checkResponse.ok || !checkData.isAdmin) {
                throw new Error("Access denied. This account does not have admin privileges.")
            }

            // Get WebAuthn options from server
            const resp = await fetch(`/api/auth/webauthn?action=login-options&email=${encodeURIComponent(biometricEmail)}`)
            const options = await resp.json()

            if (options.error) {
                throw new Error(options.error)
            }

            // Pass options to browser (FaceID/TouchID prompt)
            const asseResp = await startAuthentication(options)

            // Send response to server for verification
            const verifyResp = await fetch(`/api/auth/webauthn?action=login-verify&email=${encodeURIComponent(biometricEmail)}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(asseResp),
            })

            const verifyData = await verifyResp.json()

            if (verifyData.verified && verifyData.tempToken) {
                // Use tempToken to sign in via NextAuth
                const result = await signIn("credentials", {
                    tempToken: verifyData.tempToken,
                    redirect: false,
                })

                if (result?.error) {
                    throw new Error("Login failed after biometric verification.")
                }

                // Success - redirect to admin dashboard
                router.push(callbackUrl)
                router.refresh()
            } else {
                throw new Error(verifyData.error || "Verification failed")
            }

        } catch (err: any) {
            console.error(err)
            if (err.name === "NotAllowedError") {
                setError("Passkey authentication was canceled or timed out.")
            } else if (err.name === "NotSupportedError") {
                setError("Passkeys are not supported on this device/browser.")
            } else if (err.message?.includes("No passkey") || err.message?.includes("not found")) {
                setError("No passkey found for this email. Please sign in with password first.")
            } else {
                setError(err.message || "Something went wrong. Try signing in with password.")
            }
        } finally {
            setBiometricLoading(false)
        }
    }

    const cancelBiometric = () => {
        setShowBiometricEmail(false)
        setBiometricEmail("")
        setError("")
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 flex items-center justify-center p-4">
            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-500/10 rounded-full blur-3xl" />
            </div>

            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="relative bg-white/5 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full border border-white/10 shadow-2xl"
            >
                {/* Header */}
                <div className="text-center mb-6">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", delay: 0.2 }}
                        className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/30"
                    >
                        <Shield className="w-10 h-10 text-white" />
                    </motion.div>
                    <h1 className="text-3xl font-black text-white mb-2">Admin Portal</h1>
                    <p className="text-white/50 text-sm">
                        Secure access to YumCart administration
                    </p>
                </div>

                {/* Tab Navigation */}
                <div className="flex bg-white/5 rounded-xl p-1 mb-6">
                    <button
                        onClick={() => setActiveTab("signin")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium text-sm transition-all ${activeTab === "signin"
                            ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg"
                            : "text-white/50 hover:text-white/70"
                            }`}
                    >
                        <LogIn className="w-4 h-4" />
                        Sign In
                    </button>
                    <button
                        onClick={() => setActiveTab("setup")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium text-sm transition-all ${activeTab === "setup"
                            ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg"
                            : "text-white/50 hover:text-white/70"
                            }`}
                    >
                        <UserPlus className="w-4 h-4" />
                        First Time Setup
                    </button>
                </div>

                {/* Setup Success Message */}
                <AnimatePresence>
                    {setupSuccess && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="mb-6 p-4 bg-emerald-500/20 border border-emerald-500/30 rounded-xl flex items-center gap-3"
                        >
                            <div className="w-10 h-10 bg-emerald-500/30 rounded-full flex items-center justify-center">
                                <CheckCircle className="w-5 h-5 text-emerald-400" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-emerald-300">Admin Access Granted!</p>
                                <p className="text-xs text-emerald-300/70">Switching to sign in...</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Tab Content */}
                <AnimatePresence mode="wait">
                    {activeTab === "signin" ? (
                        <motion.div
                            key="signin"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.2 }}
                        >
                            {/* Warning Badge */}
                            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 mb-6 flex items-center gap-3">
                                <div className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Shield className="w-4 h-4 text-amber-400" />
                                </div>
                                <p className="text-xs text-amber-200/70">
                                    This area is restricted to authorized administrators only.
                                </p>
                            </div>

                            {/* Sign In Form */}
                            <form onSubmit={handleSignIn} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Admin Email
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="admin@yumcart.com"
                                            required
                                            className="w-full h-14 pl-12 pr-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            required
                                            className="w-full h-14 pl-12 pr-12 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/50 transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl"
                                    >
                                        <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-sm font-medium text-red-300">Access Denied</p>
                                            <p className="text-xs text-red-300/70 mt-1">{error}</p>
                                        </div>
                                    </motion.div>
                                )}

                                <motion.button
                                    type="submit"
                                    disabled={loading || biometricLoading}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full h-14 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-orange-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Verifying...
                                        </>
                                    ) : (
                                        <>
                                            <Shield className="w-5 h-5" />
                                            Sign In to Admin
                                            <ArrowRight className="w-5 h-5" />
                                        </>
                                    )}
                                </motion.button>
                            </form>

                            {/* Divider */}
                            <div className="relative my-6">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-white/10"></div>
                                </div>
                                <div className="relative flex justify-center text-xs">
                                    <span className="px-3 bg-transparent text-white/40">or continue with</span>
                                </div>
                            </div>

                            {/* Biometric Login */}
                            <div className="space-y-3">
                                <AnimatePresence mode="wait">
                                    {showBiometricEmail ? (
                                        <motion.div
                                            key="biometric-email"
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="space-y-3"
                                        >
                                            <div className="relative">
                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                                                <input
                                                    type="email"
                                                    value={biometricEmail}
                                                    onChange={(e) => setBiometricEmail(e.target.value)}
                                                    placeholder="Enter your admin email"
                                                    className="w-full h-14 pl-12 pr-12 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
                                                    autoFocus
                                                    onKeyDown={(e) => e.key === "Enter" && handleBiometricLogin()}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={cancelBiometric}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/50 transition-colors"
                                                >
                                                    <X className="w-5 h-5" />
                                                </button>
                                            </div>
                                            <motion.button
                                                type="button"
                                                onClick={handleBiometricLogin}
                                                disabled={biometricLoading || loading}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                className="w-full h-14 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-purple-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {biometricLoading ? (
                                                    <>
                                                        <Loader2 className="w-5 h-5 animate-spin" />
                                                        Authenticating...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Fingerprint className="w-5 h-5" />
                                                        Continue with Passkey
                                                    </>
                                                )}
                                            </motion.button>
                                        </motion.div>
                                    ) : (
                                        <motion.button
                                            key="biometric-button"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            type="button"
                                            onClick={handleBiometricLogin}
                                            disabled={loading}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            className="w-full h-14 bg-white/5 border border-white/10 text-white font-medium rounded-xl flex items-center justify-center gap-3 hover:bg-white/10 transition-all disabled:opacity-50"
                                        >
                                            <Fingerprint className="w-5 h-5 text-purple-400" />
                                            Sign in with Passkey
                                        </motion.button>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="setup"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            {/* Setup Info */}
                            <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3 mb-6 flex items-center gap-3">
                                <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Key className="w-4 h-4 text-purple-400" />
                                </div>
                                <p className="text-xs text-purple-200/70">
                                    Enter your registered email and the setup key to gain admin access.
                                </p>
                            </div>

                            {/* Setup Form */}
                            <form onSubmit={handleSetup} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Your Email
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="your@email.com"
                                            required
                                            className="w-full h-14 pl-12 pr-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Setup Key
                                    </label>
                                    <div className="relative">
                                        <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                                        <input
                                            type="password"
                                            value={setupKey}
                                            onChange={(e) => setSetupKey(e.target.value)}
                                            placeholder="Enter setup key"
                                            required
                                            className="w-full h-14 pl-12 pr-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
                                        />
                                    </div>
                                    <p className="text-xs text-white/40 mt-2">
                                        Default key: <code className="bg-white/10 px-2 py-0.5 rounded">yumcart-admin-2024</code>
                                    </p>
                                </div>

                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex items-center gap-2 p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-300 text-sm"
                                    >
                                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                        {error}
                                    </motion.div>
                                )}

                                <motion.button
                                    type="submit"
                                    disabled={loading || setupSuccess}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full h-14 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-orange-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Setting up...
                                        </>
                                    ) : (
                                        <>
                                            <UserPlus className="w-5 h-5" />
                                            Activate Admin Access
                                        </>
                                    )}
                                </motion.button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-white/10 text-center">
                    <p className="text-xs text-white/30">
                        Not an admin? <Link href="/" className="text-white/50 hover:text-white/70">Go to homepage</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    )
}
