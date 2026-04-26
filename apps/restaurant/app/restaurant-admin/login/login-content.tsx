"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Store, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, ArrowRight, Fingerprint, X, UserPlus, LogIn, CheckCircle, Key } from "lucide-react"
import { signIn } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { startAuthentication } from "@simplewebauthn/browser"

type TabType = "signin" | "register"

export default function RestaurantAdminLoginPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const callbackUrl = searchParams.get("callbackUrl") || "/restaurant-admin"
    const initialTab = searchParams.get("tab") as TabType || "signin"

    // Shared state
    const [activeTab, setActiveTab] = useState<TabType>(initialTab)
    const [email, setEmail] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    // Sign In specific state
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)

    // Register specific state
    const [name, setName] = useState("")
    const [phone, setPhone] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [registerSuccess, setRegisterSuccess] = useState(false)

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
            // First, check if user has RESTAURANT_ADMIN role
            const checkResponse = await fetch("/api/restaurant-admin/verify-role", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email })
            })

            const checkData = await checkResponse.json()

            if (!checkResponse.ok) {
                throw new Error(checkData.error || "Failed to verify credentials")
            }

            if (!checkData.isRestaurantAdmin) {
                throw new Error("Access denied. This account is not registered as a restaurant partner.")
            }

            // If restaurant admin, proceed with sign in
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false
            })

            if (result?.error) {
                throw new Error("Invalid email or password")
            }

            // Success - redirect to restaurant dashboard
            router.push(callbackUrl)
            router.refresh()

        } catch (err: any) {
            setError(err.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError("")

        if (password !== confirmPassword) {
            setError("Passwords do not match")
            setLoading(false)
            return
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters")
            setLoading(false)
            return
        }

        try {
            const response = await fetch("/api/restaurant-admin/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, name, phone })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Failed to register")
            }

            setRegisterSuccess(true)

            // Auto-switch to sign in tab after 2 seconds
            setTimeout(() => {
                setRegisterSuccess(false)
                setActiveTab("signin")
                setPassword("")
                setConfirmPassword("")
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
            // First verify this user is a restaurant admin
            const checkResponse = await fetch("/api/restaurant-admin/verify-role", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: biometricEmail })
            })

            const checkData = await checkResponse.json()

            if (!checkResponse.ok || !checkData.isRestaurantAdmin) {
                throw new Error("Access denied. This account is not registered as a restaurant partner.")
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

                // Success - redirect to restaurant dashboard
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
        <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-teal-900 to-cyan-900 flex items-center justify-center p-4">
            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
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
                        className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/30"
                    >
                        <Store className="w-10 h-10 text-white" />
                    </motion.div>
                    <h1 className="text-3xl font-black text-white mb-2">Restaurant Partner</h1>
                    <p className="text-white/50 text-sm">
                        Manage your restaurant on YumCart
                    </p>
                </div>

                {/* Tab Navigation */}
                <div className="flex bg-white/5 rounded-xl p-1 mb-6">
                    <button
                        onClick={() => setActiveTab("signin")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium text-sm transition-all ${activeTab === "signin"
                            ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg"
                            : "text-white/50 hover:text-white/70"
                            }`}
                    >
                        <LogIn className="w-4 h-4" />
                        Sign In
                    </button>
                    <button
                        onClick={() => setActiveTab("register")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium text-sm transition-all ${activeTab === "register"
                            ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg"
                            : "text-white/50 hover:text-white/70"
                            }`}
                    >
                        <UserPlus className="w-4 h-4" />
                        Register
                    </button>
                </div>

                {/* Register Success Message */}
                <AnimatePresence>
                    {registerSuccess && (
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
                                <p className="text-sm font-medium text-emerald-300">Registration Successful!</p>
                                <p className="text-xs text-emerald-300/70">Please sign in to continue...</p>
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
                            {/* Info Badge */}
                            <div className="bg-teal-500/10 border border-teal-500/20 rounded-xl p-3 mb-6 flex items-center gap-3">
                                <div className="w-8 h-8 bg-teal-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Store className="w-4 h-4 text-teal-400" />
                                </div>
                                <p className="text-xs text-teal-200/70">
                                    Restaurant partner portal. Manage orders, menu & analytics.
                                </p>
                            </div>

                            {/* Sign In Form */}
                            <form onSubmit={handleSignIn} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Email
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="restaurant@example.com"
                                            required
                                            className="w-full h-14 pl-12 pr-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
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
                                            className="w-full h-14 pl-12 pr-12 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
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
                                            <p className="text-sm font-medium text-red-300">Error</p>
                                            <p className="text-xs text-red-300/70 mt-1">{error}</p>
                                        </div>
                                    </motion.div>
                                )}

                                <motion.button
                                    type="submit"
                                    disabled={loading || biometricLoading}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full h-14 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Signing in...
                                        </>
                                    ) : (
                                        <>
                                            <Store className="w-5 h-5" />
                                            Sign In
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
                                                    placeholder="Enter your email"
                                                    className="w-full h-14 pl-12 pr-12 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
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
                                                className="w-full h-14 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-cyan-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
                                            <Fingerprint className="w-5 h-5 text-cyan-400" />
                                            Sign in with Passkey
                                        </motion.button>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="register"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            {/* Register Info */}
                            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 mb-6 flex items-center gap-3">
                                <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <UserPlus className="w-4 h-4 text-emerald-400" />
                                </div>
                                <p className="text-xs text-emerald-200/70">
                                    Register as a restaurant partner. Add your restaurant details after sign up.
                                </p>
                            </div>

                            {/* Register Form */}
                            <form onSubmit={handleRegister} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Your Name
                                    </label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="John Doe"
                                        required
                                        className="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="restaurant@example.com"
                                        required
                                        className="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+91 98765 43210"
                                        required
                                        className="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Min. 6 characters"
                                        required
                                        className="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Confirm Password
                                    </label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm password"
                                        required
                                        className="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                                    />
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
                                    disabled={loading || registerSuccess}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full h-14 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Registering...
                                        </>
                                    ) : (
                                        <>
                                            <UserPlus className="w-5 h-5" />
                                            Create Account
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
                        Not a restaurant partner? <Link href="/" className="text-white/50 hover:text-white/70">Go to homepage</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    )
}
