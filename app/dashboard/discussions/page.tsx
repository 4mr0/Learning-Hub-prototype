"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { DashboardLayout } from "@/components/dashboard-layout"
import { DiscussionCard } from "@/components/discussion-card"
import { CreateDiscussionDialog } from "@/components/create-discussion-dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { MessageSquare, Search, TrendingUp, Clock, Award } from "lucide-react"
import { useRouter } from "next/navigation"

interface Discussion {
  id: string
  title: string
  content: string
  author_id: string
  topic: string
  upvotes: number
  downvotes: number
  reply_count: number
  is_pinned: boolean
  created_at: string
  author: {
    display_name: string
    avatar_url?: string
    is_verified: boolean
    is_trusted: boolean
  }
}

interface UserProfile {
  id: string
  display_name: string
  email: string
  current_learning_topic: string
  is_verified: boolean
  is_trusted: boolean
  avatar_url?: string
}

export default function DiscussionsPage() {
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTopic, setSelectedTopic] = useState<string>("all")
  const [sortBy, setSortBy] = useState<"recent" | "popular">("recent")
  const router = useRouter()

  const topics = [
    "all",
    "programming",
    "web development",
    "data science",
    "machine learning",
    "design",
    "business",
    "languages",
    "science",
    "mathematics",
    "art",
    "music",
    "general",
  ]

  useEffect(() => {
    loadData()
  }, [selectedTopic, sortBy])

  const loadData = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      // Get user profile
      const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

      if (!profile?.current_learning_topic) {
        router.push("/onboarding")
        return
      }

      setUserProfile(profile)

      // Build query for discussions
      let query = supabase
        .from("discussions")
        .select(
          `
          *,
          author:profiles!discussions_author_id_fkey(display_name, avatar_url, is_verified, is_trusted)
        `,
        )
        .order(sortBy === "recent" ? "created_at" : "upvotes", { ascending: false })

      if (selectedTopic !== "all") {
        query = query.eq("topic", selectedTopic)
      }

      const { data: discussionsData, error } = await query

      if (error) throw error

      setDiscussions(discussionsData || [])
    } catch (error) {
      console.error("Error loading discussions:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDiscussionCreated = () => {
    loadData()
  }

  const filteredDiscussions = discussions.filter(
    (discussion) =>
      discussion.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      discussion.content.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (loading) {
    return (
      <DashboardLayout activeTab="discussions" userProfile={userProfile}>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading discussions...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout activeTab="discussions" userProfile={userProfile}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Discussions</h2>
            <p className="text-gray-600">Join the conversation and share your knowledge</p>
          </div>
          <CreateDiscussionDialog
            currentTopic={userProfile?.current_learning_topic?.toLowerCase()}
            onDiscussionCreated={handleDiscussionCreated}
          />
        </div>

        {/* Search and Filters */}
        <Card className="shadow-sm border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search discussions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={sortBy === "recent" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSortBy("recent")}
                  className={
                    sortBy === "recent"
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                      : ""
                  }
                >
                  <Clock className="w-4 h-4 mr-1" />
                  Recent
                </Button>
                <Button
                  variant={sortBy === "popular" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSortBy("popular")}
                  className={
                    sortBy === "popular"
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                      : ""
                  }
                >
                  <TrendingUp className="w-4 h-4 mr-1" />
                  Popular
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-4">
            {/* Topic Filter */}
            <div className="flex flex-wrap gap-2">
              {topics.map((topic) => (
                <Badge
                  key={topic}
                  variant={selectedTopic === topic ? "default" : "outline"}
                  className={`cursor-pointer capitalize ${
                    selectedTopic === topic
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                      : "hover:bg-gray-100"
                  }`}
                  onClick={() => setSelectedTopic(topic)}
                >
                  {topic === "all" ? "All Topics" : topic}
                </Badge>
              ))}
            </div>

            {/* Discussions */}
            {filteredDiscussions.length === 0 ? (
              <Card className="shadow-sm border-0 shadow-lg">
                <CardContent className="p-8 text-center">
                  <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No discussions found</h3>
                  <p className="text-gray-600 mb-4">
                    {searchQuery
                      ? "Try adjusting your search terms"
                      : selectedTopic === "all"
                        ? "Be the first to start a discussion!"
                        : `No discussions in ${selectedTopic} yet`}
                  </p>
                  <CreateDiscussionDialog
                    currentTopic={userProfile?.current_learning_topic?.toLowerCase()}
                    onDiscussionCreated={handleDiscussionCreated}
                  />
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredDiscussions.map((discussion) => (
                  <DiscussionCard key={discussion.id} discussion={discussion} currentUserId={userProfile?.id} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Discussion Stats */}
            <Card className="shadow-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                  Community Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Discussions</span>
                  <span className="font-semibold text-gray-900">{discussions.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Active Topics</span>
                  <span className="font-semibold text-gray-900">{new Set(discussions.map((d) => d.topic)).size}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Your Topic</span>
                  <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                    {userProfile?.current_learning_topic}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Top Contributors */}
            <Card className="shadow-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-500" />
                  Top Contributors
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {discussions
                  .reduce((acc: any[], discussion) => {
                    const existing = acc.find((item) => item.author_id === discussion.author_id)
                    if (existing) {
                      existing.count++
                    } else {
                      acc.push({
                        author_id: discussion.author_id,
                        author: discussion.author,
                        count: 1,
                      })
                    }
                    return acc
                  }, [])
                  .sort((a, b) => b.count - a.count)
                  .slice(0, 5)
                  .map((contributor, index) => (
                    <div key={contributor.author_id} className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{contributor.author.display_name}</p>
                        <p className="text-xs text-gray-500">{contributor.count} discussions</p>
                      </div>
                      {contributor.author.is_verified && (
                        <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-xs text-white">✓</span>
                        </div>
                      )}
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
