import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import { redirect } from "next/navigation"
import { updateProfile } from "@/actions/update-profile"
import { deleteAddress, setDefaultAddress } from "@/actions/address"
import { MapPin, Home, Briefcase, Users, Trash2, CheckCircle2 } from "lucide-react"
import AddAddressModal from "@/components/add-address-modal"

export default async function AddressPage() {
    const session = await auth()
    if (!session?.user?.email) redirect("/login")

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: { savedAddresses: true }
    })

    if (!user) return null

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">My Addresses</h2>
                <p className="text-gray-500">Manage your delivery locations</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Default Address Card (Current Active) */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-orange-200 ring-1 ring-orange-100 relative">
                    <div className="absolute top-4 right-4 bg-orange-100 text-orange-700 text-xs font-bold px-2 py-1 rounded">DEFAULT</div>
                    <div className="flex items-start gap-4 mb-4">
                        <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
                            <Home className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900">Current Default</h3>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{user.address || "No address set"}</p>
                        </div>
                    </div>

                    <form action={async (formData) => {
                        "use server"
                        const address = formData.get("address") as string
                        await updateProfile({ address })
                    }}>
                        <textarea
                            name="address"
                            defaultValue={user.address || ""}
                            className="w-full text-sm p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-200 outline-none mb-3"
                            rows={3}
                            placeholder="To change default directly..."
                        />
                        <button className="w-full py-2 bg-gray-900 text-white rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors">
                            Update Default
                        </button>
                    </form>
                </div>

                {/* Saved Addresses List */}
                {user.savedAddresses.map(addr => (
                    <div key={addr.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative group">
                        <div className="flex items-start gap-4 mb-4">
                            <div className={`p-2 rounded-lg ${addr.label === "Work" ? "bg-blue-50 text-blue-600" :
                                addr.label === "Friends" ? "bg-purple-50 text-purple-600" :
                                    "bg-gray-50 text-gray-600"
                                }`}>
                                {addr.label === "Work" ? <Briefcase className="h-5 w-5" /> :
                                    addr.label === "Friends" ? <Users className="h-5 w-5" /> :
                                        <MapPin className="h-5 w-5" />}
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-gray-900">{addr.label}</h3>
                                    {user.address === addr.address && (
                                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                                            <CheckCircle2 className="h-3 w-3" /> Active
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{addr.address}</p>
                            </div>
                        </div>

                        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-50">
                            {user.address !== addr.address && (
                                <form action={async () => {
                                    "use server"
                                    await setDefaultAddress(addr.address)
                                }} className="flex-1">
                                    <button className="w-full py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors">
                                        Set as Default
                                    </button>
                                </form>
                            )}

                            <form action={async () => {
                                "use server"
                                await deleteAddress(addr.id)
                            }}>
                                <button className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors" title="Delete Address">
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </form>
                        </div>
                    </div>
                ))}

                <AddAddressModal />
            </div>
        </div>
    )
}
