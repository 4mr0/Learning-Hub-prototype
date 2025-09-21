import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { UserCard } from "@/components/user-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Users, Search, TrendingUp, Award, UserCheck } from "lucide-react"

export default async function UsersPage() {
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

  // Get all users except current user
  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .neq("id", user.id)
    .order("reputation_score", { ascending: false })
    .limit(20)

  // Get users the current user is following
  const { data: following } = await supabase.from("follows").select("following_id").eq("follower_id", user.id)

  const followingIds = following?.map((f) => f.following_id) || []

  // Get top users by reputation
  const { data: topUsers } = await supabase
    .from("profiles")
    .select("*")
    .neq("id", user.id)
    .order("reputation_score", { ascending: false })
    .limit(5)

  // Get users learning the same topic
  const { data: similarUsers } = await supabase
    .from("profiles")
    .select("*")
    .eq("current_learning_topic", profile.current_learning_topic)
    .neq("id", user.id)
    .limit(5)

  return (
    <DashboardLayout activeTab="ai-chat" userProfile={profile}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Discover Users</h2>
            <p className="text-gray-600">Connect with fellow learners and experts</p>
          </div>
        </div>

        {/* Search */}
        <Card className="shadow-sm border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input placeholder="Search users by name or topic..." className="pl-10" />
              </div>
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                Search
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* All Users */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                All Users
              </h3>
              <div className="space-y-4">
                {users?.map((userProfile) => (
                  <UserCard
                    key={userProfile.id}
                    user={userProfile}
                    currentUserId={user.id}
                    isFollowing={followingIds.includes(userProfile.id)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Top Contributors */}
            <Card className="shadow-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-500" />
                  Top Contributors
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {topUsers?.map((topUser, index) => (
                  <div key={topUser.id} className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{topUser.display_name}</p>
                      <p className="text-xs text-gray-500">{topUser.reputation_score} reputation</p>
                    </div>
                    {topUser.is_verified && (
                      <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                        <span className="text-xs text-white">✓</span>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Similar Learners */}
            <Card className="shadow-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  Learning {profile.current_learning_topic}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {similarUsers?.map((similarUser) => (
                  <div key={similarUser.id} className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {similarUser.display_name.charAt(0).toUpperCase()}
                      </div>
                      {similarUser.is_verified && (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-white"></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{similarUser.display_name}</p>
                      <p className="text-xs text-gray-500">{similarUser.follower_count} followers</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Your Network */}
            <Card className="shadow-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-blue-500" />
                  Your Network
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4">
                  <div className="text-2xl font-bold text-blue-600">{profile.following_count}</div>
                  <div className="text-sm text-gray-600">Following</div>
                </div>
                <div className="text-center py-2">
                  <div className="text-2xl font-bold text-green-600">{profile.follower_count}</div>
                  <div className="text-sm text-gray-600">Followers</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
