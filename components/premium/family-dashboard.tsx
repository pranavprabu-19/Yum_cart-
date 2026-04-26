"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Users, Crown, UserPlus, Settings, Trash2, Mail, Check, X,
    IndianRupee, ChevronRight, Copy, ExternalLink, Edit2, AlertCircle,
    Clock, Shield, Sparkles, UserMinus
} from "lucide-react"
import { 
    getFamilyPlan, createFamilyPlan, inviteMember, removeMember,
    updateSpendingLimit, updateFamilyPlan, deleteFamilyPlan, leaveFamilyPlan
} from "@/actions/family"
import { InviteMemberModal } from "./invite-member-modal"
import { formatPrice } from "@/lib/utils"

interface FamilyMember {
    id: string
    email: string
    name: string | null
    role: string
    status: string
    spendingLimit: number | null
    spentThisMonth: number
    inviteCode: string
    invitedAt: string
    acceptedAt: string | null
}

interface FamilyPlan {
    id: string
    name: string
    maxMembers: number
    sharedBudget: number | null
    budgetUsed: number
    members: FamilyMember[]
}

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
    "ACCEPTED": { bg: "bg-emerald-500/20", text: "text-emerald-400", label: "Active" },
    "PENDING": { bg: "bg-amber-500/20", text: "text-amber-400", label: "Pending" },
    "DECLINED": { bg: "bg-red-500/20", text: "text-red-400", label: "Declined" },
    "REMOVED": { bg: "bg-gray-500/20", text: "text-gray-400", label: "Removed" }
}

export function FamilyDashboard() {
    const [plan, setPlan] = useState<FamilyPlan | null>(null)
    const [role, setRole] = useState<string>("MEMBER")
    const [loading, setLoading] = useState(true)
    const [showInviteModal, setShowInviteModal] = useState(false)
    const [creating, setCreating] = useState(false)
    const [editingName, setEditingName] = useState(false)
    const [planName, setPlanName] = useState("")
    const [editingLimit, setEditingLimit] = useState<string | null>(null)
    const [limitValue, setLimitValue] = useState("")

    useEffect(() => {
        loadPlan()
    }, [])

    const loadPlan = async () => {
        setLoading(true)
        try {
            const result = await getFamilyPlan()
            if (!("error" in result) && result.plan) {
                setPlan(result.plan)
                setRole(result.role || "MEMBER")
                setPlanName(result.plan.name)
            }
        } catch (error) {
            console.error("Error loading plan:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleCreatePlan = async () => {
        setCreating(true)
        try {
            const result = await createFamilyPlan()
            if (result.success) {
                await loadPlan()
            } else {
                alert(result.error)
            }
        } finally {
            setCreating(false)
        }
    }

    const handleInvite = async (email: string, name: string, limit?: number) => {
        const result = await inviteMember(email, name, limit)
        if (result.success) {
            setShowInviteModal(false)
            await loadPlan()
            // Show invite link
            if (result.inviteLink) {
                navigator.clipboard.writeText(result.inviteLink)
                alert("Invitation sent! Link copied to clipboard.")
            }
        } else {
            alert(result.error)
        }
    }

    const handleRemoveMember = async (memberId: string) => {
        if (!confirm("Are you sure you want to remove this member?")) return
        
        const result = await removeMember(memberId)
        if (result.success) {
            await loadPlan()
        } else {
            alert(result.error)
        }
    }

    const handleUpdateName = async () => {
        const result = await updateFamilyPlan({ name: planName })
        if (result.success) {
            setEditingName(false)
            await loadPlan()
        }
    }

    const handleUpdateLimit = async (memberId: string) => {
        const limit = limitValue ? parseFloat(limitValue) : null
        const result = await updateSpendingLimit(memberId, limit)
        if (result.success) {
            setEditingLimit(null)
            setLimitValue("")
            await loadPlan()
        }
    }

    const handleDeletePlan = async () => {
        if (!confirm("Are you sure you want to delete your family plan? All members will be removed.")) return
        
        const result = await deleteFamilyPlan()
        if (result.success) {
            setPlan(null)
        } else {
            alert(result.error)
        }
    }

    const handleLeavePlan = async () => {
        if (!confirm("Are you sure you want to leave this family plan?")) return
        
        const result = await leaveFamilyPlan()
        if (result.success) {
            setPlan(null)
        } else {
            alert(result.error)
        }
    }

    const isOwner = role === "OWNER"
    const activeMembers = plan?.members.filter(m => m.status === "ACCEPTED" || m.status === "PENDING") || []

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 p-6 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    // No family plan - Show creation UI
    if (!plan) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 p-6">
                <div className="max-w-2xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center py-12"
                    >
                        <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-purple-500/30">
                            <Users className="w-12 h-12 text-white" />
                        </div>
                        <h1 className="text-3xl font-black text-white mb-3">Family Plan</h1>
                        <p className="text-gray-400 mb-8 max-w-md mx-auto">
                            Share your premium benefits with up to 5 family members. Everyone gets free delivery, priority support, and more!
                        </p>

                        {/* Features */}
                        <div className="grid md:grid-cols-3 gap-4 mb-8">
                            {[
                                { icon: Users, label: "Up to 5 Members", desc: "Add your family" },
                                { icon: Shield, label: "Spending Limits", desc: "Control budgets" },
                                { icon: Sparkles, label: "Shared Benefits", desc: "Premium for all" }
                            ].map((feature, i) => (
                                <motion.div
                                    key={feature.label}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="bg-gray-900/80 rounded-2xl p-4 border border-white/10"
                                >
                                    <feature.icon className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                                    <p className="font-bold text-white">{feature.label}</p>
                                    <p className="text-xs text-gray-400">{feature.desc}</p>
                                </motion.div>
                            ))}
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleCreatePlan}
                            disabled={creating}
                            className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold rounded-2xl shadow-lg shadow-purple-500/30 flex items-center gap-2 mx-auto disabled:opacity-50"
                        >
                            {creating ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <Crown className="w-5 h-5" />
                                    Create Family Plan
                                </>
                            )}
                        </motion.button>
                        <p className="text-xs text-gray-500 mt-4">Requires yearly premium subscription</p>
                    </motion.div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 p-6">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30">
                            <Users className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            {editingName && isOwner ? (
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={planName}
                                        onChange={(e) => setPlanName(e.target.value)}
                                        className="bg-white/10 border border-white/20 rounded-lg px-3 py-1 text-white font-bold"
                                        autoFocus
                                    />
                                    <button onClick={handleUpdateName} className="text-emerald-400">
                                        <Check className="w-5 h-5" />
                                    </button>
                                    <button onClick={() => setEditingName(false)} className="text-red-400">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            ) : (
                                <h1 className="text-2xl font-black text-white flex items-center gap-2">
                                    {plan.name}
                                    {isOwner && (
                                        <button onClick={() => setEditingName(true)} className="text-gray-400 hover:text-white">
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </h1>
                            )}
                            <p className="text-gray-400 text-sm">
                                {activeMembers.length} of {plan.maxMembers} members
                            </p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        {isOwner && activeMembers.length < plan.maxMembers && (
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setShowInviteModal(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold rounded-xl shadow-lg"
                            >
                                <UserPlus className="w-5 h-5" />
                                Invite
                            </motion.button>
                        )}
                        {isOwner ? (
                            <button
                                onClick={handleDeletePlan}
                                className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-xl text-red-400 transition-colors"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        ) : (
                            <button
                                onClick={handleLeavePlan}
                                className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-xl text-red-400 font-bold transition-colors"
                            >
                                <UserMinus className="w-5 h-5" />
                                Leave
                            </button>
                        )}
                    </div>
                </motion.div>

                {/* Budget Overview (if set) */}
                {plan.sharedBudget && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-5"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-white">Monthly Budget</h3>
                            <span className="text-sm text-gray-400">
                                {formatPrice(plan.budgetUsed)} / {formatPrice(plan.sharedBudget)}
                            </span>
                        </div>
                        <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min((plan.budgetUsed / plan.sharedBudget) * 100, 100)}%` }}
                                className={`h-full rounded-full ${
                                    plan.budgetUsed / plan.sharedBudget > 0.9
                                        ? "bg-gradient-to-r from-red-500 to-orange-500"
                                        : "bg-gradient-to-r from-purple-500 to-pink-600"
                                }`}
                            />
                        </div>
                    </motion.div>
                )}

                {/* Members List */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden"
                >
                    <div className="p-5 border-b border-white/10">
                        <h3 className="font-bold text-white">Family Members</h3>
                    </div>
                    
                    <div className="divide-y divide-white/5">
                        {plan.members.filter(m => m.status !== "REMOVED").map((member, i) => {
                            const status = statusColors[member.status]
                            
                            return (
                                <motion.div
                                    key={member.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="p-4 flex items-center gap-4"
                                >
                                    {/* Avatar */}
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                        member.role === "OWNER"
                                            ? "bg-gradient-to-br from-amber-500 to-orange-600"
                                            : "bg-gradient-to-br from-purple-500 to-pink-600"
                                    }`}>
                                        {member.role === "OWNER" ? (
                                            <Crown className="w-6 h-6 text-white" />
                                        ) : (
                                            <span className="text-lg font-bold text-white">
                                                {(member.name || member.email)[0].toUpperCase()}
                                            </span>
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-white truncate">
                                                {member.name || member.email.split("@")[0]}
                                            </p>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${status.bg} ${status.text}`}>
                                                {status.label}
                                            </span>
                                            {member.role === "OWNER" && (
                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400">
                                                    Owner
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-400 truncate">{member.email}</p>
                                    </div>

                                    {/* Spending Limit */}
                                    {member.status === "ACCEPTED" && member.role !== "OWNER" && (
                                        <div className="text-right">
                                            {editingLimit === member.id ? (
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        type="number"
                                                        value={limitValue}
                                                        onChange={(e) => setLimitValue(e.target.value)}
                                                        placeholder="No limit"
                                                        className="w-24 bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-white text-sm"
                                                    />
                                                    <button onClick={() => handleUpdateLimit(member.id)} className="text-emerald-400">
                                                        <Check className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => setEditingLimit(null)} className="text-red-400">
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <div>
                                                    <p className="text-sm text-gray-400">
                                                        Spent: {formatPrice(member.spentThisMonth)}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        Limit: {member.spendingLimit ? formatPrice(member.spendingLimit) : "None"}
                                                        {isOwner && (
                                                            <button
                                                                onClick={() => {
                                                                    setEditingLimit(member.id)
                                                                    setLimitValue(member.spendingLimit?.toString() || "")
                                                                }}
                                                                className="ml-2 text-purple-400 hover:text-purple-300"
                                                            >
                                                                <Edit2 className="w-3 h-3 inline" />
                                                            </button>
                                                        )}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Actions */}
                                    {isOwner && member.role !== "OWNER" && (
                                        <button
                                            onClick={() => handleRemoveMember(member.id)}
                                            className="p-2 hover:bg-red-500/20 rounded-lg text-gray-400 hover:text-red-400 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </motion.div>
                            )
                        })}
                    </div>
                </motion.div>

                {/* Premium Benefits */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl border border-purple-500/30 p-6"
                >
                    <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-purple-400" />
                        Shared Premium Benefits
                    </h3>
                    <div className="grid md:grid-cols-2 gap-3">
                        {[
                            "Free delivery on orders above ₹100",
                            "Priority delivery (30% faster)",
                            "No surge pricing",
                            "Exclusive member discounts",
                            "Priority customer support",
                            "3x loyalty points"
                        ].map((benefit, i) => (
                            <div key={i} className="flex items-center gap-2 text-sm text-gray-300">
                                <Check className="w-4 h-4 text-purple-400" />
                                {benefit}
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Invite Modal */}
            <InviteMemberModal
                isOpen={showInviteModal}
                onClose={() => setShowInviteModal(false)}
                onInvite={handleInvite}
            />
        </div>
    )
}
