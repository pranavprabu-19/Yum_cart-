"use client"

import { login } from "@/actions/login"
import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import Link from "next/link"
import dynamic from "next/dynamic"

const BiometricLogin = dynamic(() => import("@/components/auth/biometric-login"), { ssr: false })

function SubmitButton() {
    const { pending } = useFormStatus()
    return (
        <button
            type="submit"
            disabled={pending}
            className="w-full bg-orange-600 text-white font-bold py-3 rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
        >
            {pending ? "Signing in..." : "Sign In"}
        </button>
    )
}

export default function LoginPage() {
    const [errorMessage, dispatch, isPending] = useActionState(login, undefined)

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <h1 className="text-2xl font-bold text-center mb-6">Welcome Back</h1>

                <form action={dispatch} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input name="email" type="email" required className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-orange-200" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                        <input name="password" type="password" required className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-orange-200" />
                    </div>

                    {errorMessage && (
                        <div className="bg-red-50 text-red-500 text-sm p-3 rounded-lg">
                            {errorMessage}
                        </div>
                    )}

                    <SubmitButton />
                </form>

                <div className="mt-4">
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-gray-200" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white px-2 text-gray-400">Or continue with</span>
                        </div>
                    </div>
                    <div className="mt-4">
                        <BiometricLogin />
                    </div>
                </div>

                <div className="mt-6 text-center text-sm">
                    Don&apos;t have an account? <Link href="/register" className="text-orange-600 font-bold hover:underline">Sign up</Link>
                </div>
            </div>
        </div>
    )
}
