"use client"

import { motion } from "framer-motion"
import { ShieldX, Home, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function AccessDeniedPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-gray-900 flex items-center justify-center p-4">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center max-w-md"
            >
                {/* Icon */}
                <motion.div
                    initial={{ y: -20 }}
                    animate={{ y: 0 }}
                    transition={{ type: "spring", delay: 0.2 }}
                    className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-red-500/30"
                >
                    <ShieldX className="w-12 h-12 text-red-400" />
                </motion.div>

                {/* Title */}
                <h1 className="text-4xl font-black text-white mb-3">Access Denied</h1>
                <p className="text-white/60 mb-8">
                    You don't have permission to access the admin area. 
                    This section is restricted to authorized administrators only.
                </p>

                {/* Info Box */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-8 text-left">
                    <h3 className="text-sm font-bold text-white/80 mb-2">Why am I seeing this?</h3>
                    <ul className="text-xs text-white/50 space-y-1">
                        <li>• Your account does not have admin privileges</li>
                        <li>• You may need to contact the system administrator</li>
                        <li>• If you're an admin, your session may have expired</li>
                    </ul>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                        href="/"
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-white/10 text-white font-medium rounded-xl hover:bg-white/20 transition-colors"
                    >
                        <Home className="w-5 h-5" />
                        Go to Homepage
                    </Link>
                    <Link
                        href="/admin/login"
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-orange-500/30 transition-all"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Try Different Account
                    </Link>
                </div>
            </motion.div>
        </div>
    )
}
