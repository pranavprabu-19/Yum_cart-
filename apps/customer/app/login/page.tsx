"use client"

import { login } from "@/actions/login"
import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import Link from "next/link"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const BiometricLogin = dynamic(() => import("@/components/auth/biometric-login"), { ssr: false })

function SubmitButton() {
    const { pending } = useFormStatus()
    return (
        <Button
            type="submit"
            disabled={pending}
            className="w-full h-11 font-semibold"
        >
            {pending ? "Signing in..." : "Sign In"}
        </Button>
    )
}

export default function LoginPage() {
    const [errorMessage, dispatch] = useActionState(login, undefined)

    return (
        <div className="min-h-screen flex items-center justify-center modern-page px-4">
            <div className="max-w-md w-full modern-surface p-8">
                <h1 className="modern-section-title text-center mb-2">Welcome Back</h1>
                <p className="modern-section-subtitle text-center mb-6">Sign in to continue ordering</p>

                <form action={dispatch} className="space-y-4">
                    <div>
                        <Label htmlFor="email" className="mb-1.5 block">Email</Label>
                        <Input id="email" name="email" type="email" required />
                    </div>
                    <div>
                        <Label htmlFor="password" className="mb-1.5 block">Password</Label>
                        <Input id="password" name="password" type="password" required />
                    </div>

                    {errorMessage && (
                        <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                            {errorMessage}
                        </div>
                    )}

                    <SubmitButton />
                </form>

                <div className="mt-4">
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-border/70" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                        </div>
                    </div>
                    <div className="mt-4">
                        <BiometricLogin />
                    </div>
                </div>

                <div className="mt-6 text-center text-sm">
                    Don&apos;t have an account? <Link href="/register" className="text-primary font-semibold hover:underline">Sign up</Link>
                </div>
            </div>
        </div>
    )
}
