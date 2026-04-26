"use client"

import { useState } from "react"
import { loginDriver, registerDriver } from "@/app/actions/driver"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Bike, Loader2 } from "lucide-react"
import { motion } from "framer-motion"

export default function DriverLoginPage() {
    const [isLogin, setIsLogin] = useState(true)
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    async function handleSubmit(formData: FormData) {
        setLoading(true)
        try {
            if (isLogin) {
                const res = await loginDriver(formData)
                if (res?.error) {
                    alert(res.error)
                    setLoading(false)
                    return
                }
                // If successful, redirect will happen via signIn
                // But if no redirect, reload to check session
                setTimeout(() => {
                    window.location.href = "/"
                }, 100)
            } else {
                const res = await registerDriver(formData)
                if (res?.error) {
                    alert(res.error)
                } else {
                    alert("Registration successful! Please login.")
                    setIsLogin(true)
                }
                setLoading(false)
            }
        } catch (e: any) {
            console.error("Login error:", e)
            // Check if it's a redirect error (which is actually success)
            if (e?.message?.includes("NEXT_REDIRECT") || e?.digest === "NEXT_REDIRECT") {
                // This is actually a redirect, which means login was successful
                return
            }
            alert("Something went wrong. Please check your credentials or try again.")
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden"
            >
                <div className="bg-orange-500 p-8 text-center">
                    <div className="bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                        <Bike className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">
                        {isLogin ? "Welcome Back, Partner" : "Join Our Fleet"}
                    </h1>
                    <p className="text-orange-100 text-sm mt-2">
                        {isLogin ? "Log in to start earning" : "Sign up to deliver happiness"}
                    </p>
                </div>

                <div className="p-8">
                    <form action={handleSubmit} className="space-y-4">
                        {!isLogin && (
                            <>
                                <div className="space-y-2">
                                    <Label>Full Name</Label>
                                    <Input name="name" required placeholder="John Doe" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Phone Number</Label>
                                    <Input name="phone" required placeholder="+91 98765 43210" />
                                </div>
                            </>
                        )}

                        <div className="space-y-2">
                            <Label>Email Address</Label>
                            <Input name="email" type="email" required placeholder="partner@yumcart.com" />
                        </div>

                        <div className="space-y-2">
                            <Label>Password</Label>
                            <Input name="password" type="password" required />
                        </div>

                        <Button type="submit" disabled={loading} className="w-full bg-gray-900 hover:bg-black text-white h-12 text-lg">
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isLogin ? "Login to Dashboard" : "Create Partner Account"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-sm text-gray-500 hover:text-orange-600 font-medium transition-colors"
                        >
                            {isLogin ? "Need an account? Register here" : "Already have an account? Login"}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
