"use server"

import { signIn } from "@yum-cart/auth"
import { AuthError } from "next-auth"
import prisma from "@yum-cart/database"

export async function login(prevState: string | undefined, formData: FormData) {
    try {
        const email = formData.get("email") as string

        // Verify user exists and check role
        if (email) {
            const user = await prisma.user.findUnique({
                where: { email },
                select: { role: true }
            })

            if (user) {
                // Reject non-USER roles from customer app login
                if (user.role === "ADMIN") {
                    return "Access denied. Please use /admin/login for admin access."
                }
                if (user.role === "RESTAURANT_ADMIN") {
                    return "Access denied. Please use http://localhost:3001/login for restaurant partner access."
                }
                if (user.role === "RIDER") {
                    return "Access denied. Please use http://localhost:3002/login for driver access."
                }
            }
        }

        await signIn("credentials", {
            ...Object.fromEntries(formData),
            redirectTo: "/"
        })
    } catch (error) {
        if (error instanceof AuthError) {
            switch (error.type) {
                case "CredentialsSignin":
                    return "Invalid credentials."
                default:
                    return "Something went wrong."
            }
        }
        throw error
    }
}
