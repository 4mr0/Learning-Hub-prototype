import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ExternalLink, ArrowUp, MessageCircle, Clock, Users } from "lucide-react"

export default async function RedditPage() {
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

  // Mock Reddit data - in a real app, you'd fetch from Reddit API
  const mockRedditPosts = [
    {
      id: 1,
      title: `Best resources for learning ${profile.current_learning_topic}?`,
      subreddit: `r/learn${profile.current_learning_topic.replace(/\s+/g, "")}`,
      author: "u/learner123",
      upvotes: 245,
      comments: 67,
      timeAgo: "4 hours ago",
      content: `I'm just starting with ${profile.current_learning_topic} and looking for the best resources...`,
    },
    {
      id: 2,
      title: `${profile.current_learning_topic} project showcase - feedback welcome!`,
      subreddit: `r/${profile.current_learning_topic.toLowerCase().replace(/\s+/g, "")}`,
      author: "u/developer456",
      upvotes: 189,
      comments: 34,
      timeAgo: "6 hours ago",
      content: `Just finished my first ${profile.current_learning_topic} project...`,
    },
    {
      id: 3,
      title: `Common mistakes in ${profile.current_learning_topic} - avoid these!`,
      subreddit: `r/programming`,
      author: "u/expert789",
      upvotes: 567,
      comments: 123,
      timeAgo: "1 day ago",
      content: `After years of working with ${profile.current_learning_topic}, here are the most common mistakes...`,
    },
  ]

  const relatedSubreddits = [
    `r/learn${profile.current_learning_topic.replace(/\s+/g, "")}`,
    `r/${profile.current_learning_topic.toLowerCase().replace(/\s+/g, "")}`,
    "r/programming",
    "r/learnprogramming",
    "r/webdev",
    "r/coding",
  ]

  return (
    <DashboardLayout activeTab="reddit" userProfile={profile}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Reddit Communities</h2>
            <p className="text-gray-600">Discover discussions about {profile.current_learning_topic}</p>
          </div>
          <Button className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
            <ExternalLink className="w-4 h-4 mr-2" />
            Open Reddit
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4">
            {mockRedditPosts.map((post) => (
              <Card key={post.id} className="shadow-sm border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    {/* Upvote Section */}
                    <div className="flex flex-col items-center gap-1 text-gray-500">
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:text-orange-500">
                        <ArrowUp className="w-4 h-4" />
                      </Button>
                      <span className="text-xs font-medium">{post.upvotes}</span>
                    </div>

                    {/* Post Content */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          {post.subreddit}
                        </Badge>
                        <span className="text-xs text-gray-500">by {post.author}</span>
                        <span className="text-xs text-gray-500">•</span>
                        <span className="text-xs text-gray-500">{post.timeAgo}</span>
                      </div>

                      <h3 className="font-semibold text-gray-900 mb-2 hover:text-blue-600 cursor-pointer">
                        {post.title}
                      </h3>

                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{post.content}</p>

                      <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" className="h-8 text-gray-500 hover:text-gray-700">
                          <MessageCircle className="w-4 h-4 mr-1" />
                          {post.comments} comments
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 text-gray-500 hover:text-gray-700">
                          <ExternalLink className="w-4 h-4 mr-1" />
                          View on Reddit
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Related Subreddits */}
            <Card className="shadow-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-orange-500" />
                  Related Communities
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {relatedSubreddits.map((subreddit) => (
                  <Button
                    key={subreddit}
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start h-8 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  >
                    {subreddit}
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Trending Posts */}
            <Card className="shadow-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-500" />
                  Trending Now
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  `${profile.current_learning_topic} vs alternatives`,
                  "Best practices for beginners",
                  "Career advice and tips",
                  "Latest updates and news",
                ].map((topic, index) => (
                  <div key={index} className="p-2 border rounded hover:bg-gray-50 cursor-pointer">
                    <p className="text-sm text-gray-700">{topic}</p>
                    <p className="text-xs text-gray-500 mt-1">Trending in multiple communities</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
