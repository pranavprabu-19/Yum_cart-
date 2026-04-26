"use client"

import { Button } from "@/components/ui/button"
import { Clock, CheckCircle2, RefreshCw, ShieldCheck, Ban, ChevronRight } from "lucide-react"
import { useRouter } from "next/navigation"
import { getDriverSession, verifyDriver } from "@/app/actions/driver"
import { useState, useEffect } from "react"

export default function DriverStatusPage() {
    const router = useRouter()
    const [driverStatus, setDriverStatus] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    const fetchStatus = async () => {
        setLoading(true)
        const driver = await getDriverSession()
        setDriverStatus(driver)
        setLoading(false)
    }

    useEffect(() => {
        fetchStatus()
    }, [])

    const isVerified = driverStatus?.isVerified
    // Assuming status logic or reusing a field. 
    // In our schema 'status' is usually "OFFLINE"/"AVAILABLE". 
    // We'll stick to 'isVerified' boolean for the main check.

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 text-center font-sans">
                <div className="max-w-md w-full space-y-8">
                    <div className="flex justify-center">
                        <RefreshCw className="w-10 h-10 text-orange-500 animate-spin" />
                    </div>
                    <p className="text-lg text-gray-400">Loading status...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 text-center font-sans selection:bg-orange-500/30">
            <div className="max-w-md w-full space-y-8">

                {/* Status Icon */}
                <div className="flex justify-center">
                    <div className="relative">
                        <div className="absolute inset-0 bg-orange-500/20 rounded-full blur-xl animate-pulse" />
                        <div className="relative w-24 h-24 bg-gradient-to-br from-orange-400 to-red-600 rounded-full flex items-center justify-center shadow-xl">
                            {isVerified ? (
                                <ShieldCheck className="w-10 h-10 text-white" />
                            ) : (
                                <Clock className="w-10 h-10 text-white animate-pulse" />
                            )}
                        </div>
                    </div>
                </div>

                {/* Status Message */}
                <div className="space-y-3">
                    <h1 className="text-2xl font-bold tracking-tight">
                        {isVerified ? "Application Approved!" : "Application Under Review"}
                    </h1>
                    <p className="text-gray-400">
                        {isVerified
                            ? "Congratulations! You're all set to start earning."
                            : "Thanks for signing up! Our team is verifying your documents. This usually takes 24-48 hours."}
                    </p>
                </div>

                {/* Timeline / Steps */}
                <div className="bg-gray-900 rounded-2xl p-6 border border-white/5 space-y-6 text-left">
                    <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                            <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                                <CheckCircle2 className="w-4 h-4 text-black" />
                            </div>
                            <div className={`w-0.5 h-full ${isVerified ? 'bg-green-500/30' : 'bg-gray-800'} my-1`} />
                        </div>
                        <div className="pb-4">
                            <h3 className="font-bold text-sm">Documents Uploaded</h3>
                            <p className="text-xs text-gray-400">Received on {new Date().toLocaleDateString()}</p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                            <div className={`w-6 h-6 rounded-full ${isVerified ? 'bg-green-500' : 'bg-orange-500 animate-pulse'} flex items-center justify-center`}>
                                {isVerified ? (
                                    <CheckCircle2 className="w-4 h-4 text-black" />
                                ) : (
                                    <span className="w-2 h-2 bg-white rounded-full" />
                                )}
                            </div>
                            <div className={`w-0.5 h-full ${isVerified ? 'bg-green-500/30' : 'bg-gray-800'} my-1`} />
                        </div>
                        <div className="pb-4">
                            <h3 className={`font-bold text-sm ${isVerified ? 'text-green-400' : 'text-orange-400'}`}>
                                {isVerified ? "Verification Complete" : "Verification in Progress"}
                            </h3>
                            <p className="text-xs text-gray-400">
                                {isVerified ? "All checks passed successfully." : "We are checking your License and ID"}
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                            <div className={`w-6 h-6 rounded-full ${isVerified ? 'bg-green-500' : 'bg-gray-800 border-2 border-gray-700'} flex items-center justify-center`}>
                                {isVerified && <CheckCircle2 className="w-4 h-4 text-black" />}
                            </div>
                        </div>
                        <div>
                            <h3 className={`font-bold text-sm ${isVerified ? 'text-white' : 'text-gray-500'}`}>Ready for Orders</h3>
                            <p className={`text-xs ${isVerified ? 'text-gray-400' : 'text-gray-600'}`}>
                                {isVerified ? "You can now accept delivery requests!" : "Start earning immediately after approval"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="space-y-4 pt-4">
                    {/* Demo Feature: Auto Approve */}
                    {!isVerified && (
                        <div className="p-4 bg-gray-900/50 rounded-xl border border-dashed border-gray-700">
                            <p className="text-xs text-gray-500 mb-2 uppercase tracking-widest">Dev / Demo Option</p>
                            <form action={async () => {
                                await verifyDriver()
                                router.refresh()
                                fetchStatus()
                            }}>
                                <p className="text-sm text-gray-400 mb-3">Waiting takes too long?</p>
                                <Button type="submit" className="w-full bg-green-600 text-white hover:bg-green-700 h-10 rounded-xl font-bold">
                                    Simulate Admin Approval
                                </Button>
                            </form>
                        </div>
                    )}

                    <div className="flex gap-2">
                        <Button
                            onClick={() => {
                                router.refresh()
                                fetchStatus()
                            }}
                            className="flex-1 bg-white text-black hover:bg-gray-200 h-12 rounded-xl font-bold"
                        >
                            <RefreshCw className="w-4 h-4 mr-2" /> Check Status
                        </Button>

                        {isVerified && (
                            <Button
                                onClick={() => router.refresh()} // Refreshing page should load dashboard component instead of this page
                                className="flex-1 bg-orange-500 text-white hover:bg-orange-600 h-12 rounded-xl font-bold"
                            >
                                Dashboard <ChevronRight className="w-4 h-4 ml-2" />
                            </Button>
                        )}
                    </div>
                </div>

                <div className="text-xs text-gray-600">
                    Application ID: APP-283920
                </div>
            </div>
        </div>
    )
}
