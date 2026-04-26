import { redirect } from "next/navigation"

// Redirect to the unified admin login page with setup tab
export default function AdminSetupPage() {
    redirect("/admin/login?tab=setup")
}
