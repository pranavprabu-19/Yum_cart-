"use client"

import { register } from "@/actions/register"
import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function RegisterPage() {
    const [error, setError] = useState<string | undefined>("")
    const [success, setSuccess] = useState<string | undefined>("")
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    const handleSubmit = (formData: FormData) => {
        setError("")
        setSuccess("")

        const values = Object.fromEntries(formData.entries())

        startTransition(() => {
            register(values as any)
                .then((data) => {
                    if (data.error) setError(data.error)
                    if (data.success) {
                        setSuccess(data.success)
                        setTimeout(() => router.push("/login"), 1500)
                    }
                })
        })
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <h1 className="text-2xl font-bold text-center mb-6">Create Account</h1>

                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input name="name" type="text" required className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-orange-200" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input name="email" type="email" required className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-orange-200" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                        <input name="password" type="password" required className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-orange-200" />
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-500 text-sm p-3 rounded-lg">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="bg-green-50 text-green-500 text-sm p-3 rounded-lg">
                            {success}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full bg-orange-600 text-white font-bold py-3 rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
                    >
                        {isPending ? "Creating Account..." : "Sign Up"}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm">
                    Already have an account? <Link href="/login" className="text-orange-600 font-bold hover:underline">Sign in</Link>
                </div>
            </div>
        </div>
    )
}
