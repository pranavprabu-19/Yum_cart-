"use client"

import { register } from "@/actions/register"
import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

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
        <div className="min-h-screen flex items-center justify-center modern-page px-4">
            <div className="max-w-md w-full modern-surface p-8">
                <h1 className="modern-section-title text-center mb-2">Create Account</h1>
                <p className="modern-section-subtitle text-center mb-6">Get started with YumCart</p>

                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name" className="mb-1.5 block">Name</Label>
                        <Input id="name" name="name" type="text" required />
                    </div>
                    <div>
                        <Label htmlFor="email" className="mb-1.5 block">Email</Label>
                        <Input id="email" name="email" type="email" required />
                    </div>
                    <div>
                        <Label htmlFor="password" className="mb-1.5 block">Password</Label>
                        <Input id="password" name="password" type="password" required />
                    </div>

                    {error && (
                        <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
                            {success}
                        </div>
                    )}

                    <Button
                        type="submit"
                        disabled={isPending}
                        className="w-full h-11 font-semibold"
                    >
                        {isPending ? "Creating Account..." : "Sign Up"}
                    </Button>
                </form>

                <div className="mt-6 text-center text-sm">
                    Already have an account? <Link href="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
                </div>
            </div>
        </div>
    )
}
