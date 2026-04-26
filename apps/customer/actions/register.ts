"use server"

import { RegisterSchema } from "@/lib/zod"
import prisma from "@yum-cart/database"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { signIn } from "@yum-cart/auth"

export async function register(values: z.infer<typeof RegisterSchema>) {
    const validatedFields = RegisterSchema.safeParse(values)

    if (!validatedFields.success) {
        return { error: "Invalid fields!" }
    }

    const { email, password, name, role } = validatedFields.data
    const hashedPassword = await bcrypt.hash(password, 10)

    const existingUser = await prisma.user.findUnique({
        where: { email },
    })

    if (existingUser) {
        return { error: "Email already in use!" }
    }

    await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword,
            role,
        },
    })

    // Auto-login and redirect to home
    await signIn("credentials", {
        email,
        password,
        redirectTo: "/"
    })

    return { success: "User created!" }
}
