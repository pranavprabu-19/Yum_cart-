import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import { redirect } from "next/navigation"
import { updateProfile } from "@/actions/update-profile"
import BiometricSettings from "@/components/profile/biometric-settings"

export default async function SettingsPage() {
    const session = await auth()
    if (!session?.user?.email) redirect("/login")

    const user = await prisma.user.findUnique({
        where: { email: session.user.email }
    })

    if (!user) return null

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Settings</h2>
                <p className="text-gray-500">Update your personal information</p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 max-w-2xl">
                <form action={async (formData) => {
                    "use server"
                    const name = formData.get("name") as string
                    const phone = formData.get("phone") as string
                    await updateProfile({ name, phone })
                }} className="space-y-6">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                            <input
                                name="name"
                                type="text"
                                defaultValue={user.name}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-200 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
                            <input
                                name="phone"
                                type="tel"
                                defaultValue={user.phone || ""}
                                placeholder="+91 9999999999"
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-200 outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                        <input
                            type="email"
                            value={user.email}
                            disabled
                            className="w-full p-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed"
                        />
                        <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                    </div>

                    <div className="pt-4">
                        <button className="px-6 py-3 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700 transition-colors">
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>

            {/* Security Settings */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 max-w-2xl">
                <h3 className="font-bold text-gray-900 text-lg mb-4">Security & Login</h3>
                <BiometricSettings />
            </div>
        </div>
    )
}
