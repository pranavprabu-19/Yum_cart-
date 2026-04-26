"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"
import { revalidatePath } from "next/cache"
import { nanoid } from "nanoid"

interface FamilyMember {
    id: string
    email: string
    status: string
    role: string
}

// Get family plan for current user
export async function getFamilyPlan() {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        // Check if user owns a family plan
        const ownedPlan = await prisma.familyPlan.findUnique({
            where: { ownerId: session.user.id },
            include: {
                members: {
                    orderBy: { invitedAt: "asc" }
                }
            }
        })

        if (ownedPlan) {
            return { plan: ownedPlan, role: "OWNER" }
        }

        // Check if user is a member of a family plan
        const membership = await prisma.familyMember.findFirst({
            where: {
                userId: session.user.id,
                status: "ACCEPTED"
            },
            include: {
                familyPlan: {
                    include: {
                        members: {
                            orderBy: { invitedAt: "asc" }
                        }
                    }
                }
            }
        })

        if (membership) {
            return { plan: membership.familyPlan, role: membership.role, membership }
        }

        return { plan: null }
    } catch (error) {
        console.error("Error fetching family plan:", error)
        return { error: "Failed to fetch family plan" }
    }
}

// Create a new family plan
export async function createFamilyPlan(name: string = "My Family") {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        // Check if user already has a family plan
        const existing = await prisma.familyPlan.findUnique({
            where: { ownerId: session.user.id }
        })

        if (existing) {
            return { error: "You already have a family plan" }
        }

        // Check premium subscription
        const subscription = await prisma.premiumSubscription.findUnique({
            where: { userId: session.user.id }
        })

        if (!subscription || subscription.status !== "ACTIVE" || subscription.plan !== "YEARLY") {
            return { error: "Family plans are available with yearly premium subscription" }
        }

        const plan = await prisma.familyPlan.create({
            data: {
                ownerId: session.user.id,
                name,
                maxMembers: 5,
                budgetResetDate: getNextMonthStart()
            }
        })

        // Add owner as first member
        await prisma.familyMember.create({
            data: {
                familyPlanId: plan.id,
                userId: session.user.id,
                email: session.user.email || "",
                name: session.user.name || "Owner",
                role: "OWNER",
                status: "ACCEPTED",
                inviteCode: nanoid(10),
                acceptedAt: new Date()
            }
        })

        revalidatePath("/premium/family")
        return { success: true, plan }
    } catch (error) {
        console.error("Error creating family plan:", error)
        return { error: "Failed to create family plan" }
    }
}

// Invite a member to family plan
export async function inviteMember(email: string, name: string, spendingLimit?: number) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        const plan = await prisma.familyPlan.findUnique({
            where: { ownerId: session.user.id },
            include: { members: true }
        })

        if (!plan) {
            return { error: "You don't have a family plan" }
        }

        // Check member limit
        const activeMembers = plan.members.filter((m: FamilyMember) => m.status !== "REMOVED" && m.status !== "DECLINED")
        if (activeMembers.length >= plan.maxMembers) {
            return { error: `Maximum ${plan.maxMembers} members allowed` }
        }

        // Check if already invited
        const existingInvite = plan.members.find((m: FamilyMember) => m.email === email && m.status !== "REMOVED")
        if (existingInvite) {
            return { error: "This email has already been invited" }
        }

        const inviteCode = nanoid(10)

        const member = await prisma.familyMember.create({
            data: {
                familyPlanId: plan.id,
                email,
                name,
                role: "MEMBER",
                status: "PENDING",
                spendingLimit,
                inviteCode
            }
        })

        // TODO: Send email invitation with inviteCode

        revalidatePath("/premium/family")
        return {
            success: true,
            member,
            inviteLink: `${process.env.NEXT_PUBLIC_APP_URL}/premium/family/join?code=${inviteCode}`
        }
    } catch (error) {
        console.error("Error inviting member:", error)
        return { error: "Failed to send invitation" }
    }
}

// Accept family invitation
export async function acceptInvitation(inviteCode: string) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        const invitation = await prisma.familyMember.findUnique({
            where: { inviteCode },
            include: { familyPlan: true }
        })

        if (!invitation) {
            return { error: "Invalid invitation code" }
        }

        if (invitation.status !== "PENDING") {
            return { error: "This invitation is no longer valid" }
        }

        // Check if user email matches
        if (invitation.email !== session.user.email) {
            return { error: "This invitation was sent to a different email address" }
        }

        // Check if user is already in a family plan
        const existingMembership = await prisma.familyMember.findFirst({
            where: {
                userId: session.user.id,
                status: "ACCEPTED"
            }
        })

        if (existingMembership) {
            return { error: "You're already a member of a family plan" }
        }

        await prisma.familyMember.update({
            where: { id: invitation.id },
            data: {
                userId: session.user.id,
                status: "ACCEPTED",
                acceptedAt: new Date()
            }
        })

        revalidatePath("/premium/family")
        return { success: true, planName: invitation.familyPlan.name }
    } catch (error) {
        console.error("Error accepting invitation:", error)
        return { error: "Failed to accept invitation" }
    }
}

// Decline family invitation
export async function declineInvitation(inviteCode: string) {
    try {
        const invitation = await prisma.familyMember.findUnique({
            where: { inviteCode }
        })

        if (!invitation || invitation.status !== "PENDING") {
            return { error: "Invalid invitation" }
        }

        await prisma.familyMember.update({
            where: { id: invitation.id },
            data: { status: "DECLINED" }
        })

        return { success: true }
    } catch (error) {
        console.error("Error declining invitation:", error)
        return { error: "Failed to decline invitation" }
    }
}

// Remove a member from family plan
export async function removeMember(memberId: string) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        const member = await prisma.familyMember.findUnique({
            where: { id: memberId },
            include: { familyPlan: true }
        })

        if (!member) {
            return { error: "Member not found" }
        }

        // Only owner can remove members
        if (member.familyPlan.ownerId !== session.user.id) {
            return { error: "Only the plan owner can remove members" }
        }

        // Cannot remove owner
        if (member.role === "OWNER") {
            return { error: "Cannot remove the plan owner" }
        }

        await prisma.familyMember.update({
            where: { id: memberId },
            data: { status: "REMOVED" }
        })

        revalidatePath("/premium/family")
        return { success: true }
    } catch (error) {
        console.error("Error removing member:", error)
        return { error: "Failed to remove member" }
    }
}

// Update member spending limit
export async function updateSpendingLimit(memberId: string, limit: number | null) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        const member = await prisma.familyMember.findUnique({
            where: { id: memberId },
            include: { familyPlan: true }
        })

        if (!member) {
            return { error: "Member not found" }
        }

        if (member.familyPlan.ownerId !== session.user.id) {
            return { error: "Only the plan owner can update spending limits" }
        }

        await prisma.familyMember.update({
            where: { id: memberId },
            data: { spendingLimit: limit }
        })

        revalidatePath("/premium/family")
        return { success: true }
    } catch (error) {
        console.error("Error updating spending limit:", error)
        return { error: "Failed to update spending limit" }
    }
}

// Update family plan settings
export async function updateFamilyPlan(data: { name?: string; sharedBudget?: number | null }) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        await prisma.familyPlan.update({
            where: { ownerId: session.user.id },
            data
        })

        revalidatePath("/premium/family")
        return { success: true }
    } catch (error) {
        console.error("Error updating family plan:", error)
        return { error: "Failed to update family plan" }
    }
}

// Leave family plan (for members, not owner)
export async function leaveFamilyPlan() {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        const membership = await prisma.familyMember.findFirst({
            where: {
                userId: session.user.id,
                status: "ACCEPTED"
            }
        })

        if (!membership) {
            return { error: "You're not a member of any family plan" }
        }

        if (membership.role === "OWNER") {
            return { error: "As the owner, you cannot leave. You can delete the family plan instead." }
        }

        await prisma.familyMember.update({
            where: { id: membership.id },
            data: { status: "REMOVED" }
        })

        revalidatePath("/premium/family")
        return { success: true }
    } catch (error) {
        console.error("Error leaving family plan:", error)
        return { error: "Failed to leave family plan" }
    }
}

// Delete family plan (owner only)
export async function deleteFamilyPlan() {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        const plan = await prisma.familyPlan.findUnique({
            where: { ownerId: session.user.id }
        })

        if (!plan) {
            return { error: "You don't have a family plan to delete" }
        }

        // Delete all members first, then the plan
        await prisma.familyMember.deleteMany({
            where: { familyPlanId: plan.id }
        })

        await prisma.familyPlan.delete({
            where: { id: plan.id }
        })

        revalidatePath("/premium/family")
        return { success: true }
    } catch (error) {
        console.error("Error deleting family plan:", error)
        return { error: "Failed to delete family plan" }
    }
}

// Helper function to get the start of next month
function getNextMonthStart(): Date {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth() + 1, 1)
}
