import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"

export default async function ChatsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile?.current_learning_topic) {
    redirect("/onboarding")
  }

  return (
    <DashboardLayout activeTab="chats" userProfile={profile}>
      <div className="space-y-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Group Chats Coming Soon</h2>
          <p className="text-gray-600">
            Real-time group discussions for {profile.current_learning_topic} will be available soon.
          </p>
        </div>
      </div>
    </DashboardLayout>
  )
}
