import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { AIChat } from "@/components/ai-chat"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Clock, Target, TrendingUp } from "lucide-react"

export default async function DashboardPage() {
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
    <DashboardLayout activeTab="ai-chat" userProfile={profile}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
          <h2 className="text-2xl font-bold mb-2">Welcome back, {profile.display_name}!</h2>
          <p className="text-blue-100 mb-4">Continue your learning journey in {profile.current_learning_topic}</p>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              <span>Current Focus: {profile.current_learning_topic}</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <span>Reputation: {profile.reputation_score}</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* AI Chat */}
          <Card className="shadow-sm border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-gray-900">AI Learning Assistant</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-[500px]">
                <AIChat className="h-full" />
              </div>
            </CardContent>
          </Card>

          {/* Learning Resources */}
          <div className="space-y-6">
            {/* Today's Recommendations */}
            <Card className="shadow-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  Recommended for You
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  {
                    title: `Advanced ${profile.current_learning_topic} Concepts`,
                    type: "Article",
                    duration: "15 min read",
                    difficulty: "Intermediate",
                  },
                  {
                    title: `${profile.current_learning_topic} Best Practices`,
                    type: "Video",
                    duration: "22 min",
                    difficulty: "Beginner",
                  },
                  {
                    title: `Hands-on ${profile.current_learning_topic} Project`,
                    type: "Tutorial",
                    duration: "1.5 hours",
                    difficulty: "Advanced",
                  },
                ].map((resource, index) => (
                  <div key={index} className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{resource.title}</h4>
                      <Badge
                        variant="secondary"
                        className={`text-xs ${
                          resource.difficulty === "Beginner"
                            ? "bg-green-50 text-green-700"
                            : resource.difficulty === "Intermediate"
                              ? "bg-yellow-50 text-yellow-700"
                              : "bg-red-50 text-red-700"
                        }`}
                      >
                        {resource.difficulty}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3 h-3" />
                        {resource.type}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {resource.duration}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Learning Progress */}
            <Card className="shadow-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900">Your Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-700">Weekly Goal</span>
                      <span className="text-gray-500">3/5 hours</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full w-3/5"></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">12</div>
                      <div className="text-xs text-blue-700">Topics Completed</div>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">47</div>
                      <div className="text-xs text-green-700">Hours Learned</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
