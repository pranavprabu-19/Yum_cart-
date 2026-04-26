import { Wallet } from "lucide-react"
import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import { redirect } from "next/navigation"
import { formatPrice } from "@yum-cart/lib"
import AddMoneyButton from "@/components/wallet-add-money"
import GoogleWalletButton from "@/components/google-wallet-button"

export default async function WalletPage() {
    const session = await auth()
    if (!session?.user?.email) redirect("/login")

    const user = await prisma.user.findUnique({
        where: { email: session.user.email }
    })

    if (!user) return null
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">YumWallet</h2>
                <p className="text-gray-500">Manage your payment methods and balance.</p>
            </div>

            {/* Balance Card */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Wallet className="h-32 w-32" />
                </div>

                <div className="relative z-10">
                    <p className="text-gray-400 font-medium mb-1">Available Balance</p>
                    <h1 className="text-4xl font-bold mb-8">{formatPrice(user.walletBalance || 0)}</h1>

                    <div className="flex gap-4 items-center">
                        <AddMoneyButton />
                        <GoogleWalletButton userId={user.id} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Saved Cards */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-gray-900">Saved Cards</h3>
                        <button className="text-orange-600 text-sm font-bold hover:underline">+ Add New</button>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center gap-4 p-3 border border-gray-100 rounded-lg bg-gray-50">
                            <div className="w-10 h-6 bg-gray-200 rounded"></div>
                            <div className="flex-1">
                                <p className="font-medium text-sm text-gray-900">•••• •••• •••• 4242</p>
                                <p className="text-xs text-gray-500">Expires 12/26</p>
                            </div>
                            <button className="text-gray-400 hover:text-red-500"><span className="sr-only">Delete</span>×</button>
                        </div>
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-6">Recent Transactions</h3>
                    <div className="space-y-6">
                        <p className="text-gray-500 text-sm text-center py-4">No recent transactions</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
