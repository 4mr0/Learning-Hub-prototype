"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { ArrowUp, ArrowDown, MessageCircle, Clock, Pin, Award, Send } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"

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

interface Reply {
  id: string
  content: string
  author_id: string
  upvotes: number
  downvotes: number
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

export default function DiscussionDetailPage({ params }: { params: { id: string } }) {
  const [discussion, setDiscussion] = useState<Discussion | null>(null)
  const [replies, setReplies] = useState<Reply[]>([])
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [replyContent, setReplyContent] = useState("")
  const [submittingReply, setSubmittingReply] = useState(false)
  const router = useRouter()

  useEffect(() => {
    loadData()
  }, [params.id])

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

      // Get discussion
      const { data: discussionData, error: discussionError } = await supabase
        .from("discussions")
        .select(
          `
          *,
          author:profiles!discussions_author_id_fkey(display_name, avatar_url, is_verified, is_trusted)
        `,
        )
        .eq("id", params.id)
        .single()

      if (discussionError) throw discussionError

      setDiscussion(discussionData)

      // Get replies
      const { data: repliesData, error: repliesError } = await supabase
        .from("discussion_replies")
        .select(
          `
          *,
          author:profiles!discussion_replies_author_id_fkey(display_name, avatar_url, is_verified, is_trusted)
        `,
        )
        .eq("discussion_id", params.id)
        .order("created_at", { ascending: true })

      if (repliesError) throw repliesError

      setReplies(repliesData || [])
    } catch (error) {
      console.error("Error loading discussion:", error)
      router.push("/dashboard/discussions")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyContent.trim() || !userProfile || submittingReply) return

    setSubmittingReply(true)
    try {
      const supabase = createClient()

      const { error } = await supabase.from("discussion_replies").insert({
        discussion_id: params.id,
        content: replyContent.trim(),
        author_id: userProfile.id,
      })

      if (error) throw error

      setReplyContent("")
      loadData() // Reload to get updated replies
    } catch (error) {
      console.error("Error submitting reply:", error)
    } finally {
      setSubmittingReply(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout activeTab="discussions" userProfile={userProfile}>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading discussion...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!discussion) {
    return (
      <DashboardLayout activeTab="discussions" userProfile={userProfile}>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Discussion not found</h2>
          <Link href="/dashboard/discussions">
            <Button>Back to Discussions</Button>
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout activeTab="discussions" userProfile={userProfile}>
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Link href="/dashboard/discussions" className="hover:text-blue-600">
            Discussions
          </Link>
          <span>•</span>
          <span className="truncate">{discussion.title}</span>
        </div>

        {/* Main Discussion */}
        <Card className="shadow-sm border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex gap-4">
              {/* Voting Section */}
              <div className="flex flex-col items-center gap-2 text-gray-500">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:text-green-600">
                  <ArrowUp className="w-5 h-5" />
                </Button>
                <span className="text-lg font-medium">{discussion.upvotes - discussion.downvotes}</span>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:text-red-600">
                  <ArrowDown className="w-5 h-5" />
                </Button>
              </div>

              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  {discussion.is_pinned && <Pin className="w-4 h-4 text-blue-600" />}
                  <Badge variant="outline" className="text-xs">
                    {discussion.topic}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <Avatar className="w-6 h-6">
                      <AvatarImage src={discussion.author.avatar_url || "/placeholder.svg"} />
                      <AvatarFallback className="text-xs bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                        {discussion.author.display_name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-gray-700 font-medium">{discussion.author.display_name}</span>
                    {discussion.author.is_verified && (
                      <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                        <span className="text-xs text-white">✓</span>
                      </div>
                    )}
                    {discussion.author.is_trusted && <Award className="w-4 h-4 text-yellow-500" />}
                  </div>
                  <span className="text-sm text-gray-500">•</span>
                  <span className="text-sm text-gray-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(discussion.created_at).toLocaleDateString()}
                  </span>
                </div>

                <h1 className="text-2xl font-bold text-gray-900 mb-4">{discussion.title}</h1>
                <div className="prose prose-sm max-w-none text-gray-700 mb-4">
                  <p className="whitespace-pre-wrap">{discussion.content}</p>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4" />
                    {replies.length} replies
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reply Form */}
        {userProfile && (
          <Card className="shadow-sm border-0 shadow-lg">
            <CardContent className="p-4">
              <form onSubmit={handleSubmitReply} className="space-y-4">
                <div className="flex items-start gap-3">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={userProfile.avatar_url || "/placeholder.svg"} />
                    <AvatarFallback className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm">
                      {userProfile.display_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Textarea
                      placeholder="Share your thoughts..."
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      className="min-h-[100px] resize-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={!replyContent.trim() || submittingReply}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {submittingReply ? "Posting..." : "Post Reply"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Replies */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Replies ({replies.length})</h3>
          {replies.map((reply) => (
            <Card key={reply.id} className="shadow-sm border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  {/* Voting Section */}
                  <div className="flex flex-col items-center gap-1 text-gray-500">
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:text-green-600">
                      <ArrowUp className="w-3 h-3" />
                    </Button>
                    <span className="text-sm font-medium">{reply.upvotes - reply.downvotes}</span>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:text-red-600">
                      <ArrowDown className="w-3 h-3" />
                    </Button>
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Avatar className="w-5 h-5">
                        <AvatarImage src={reply.author.avatar_url || "/placeholder.svg"} />
                        <AvatarFallback className="text-xs bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                          {reply.author.display_name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium text-gray-700">{reply.author.display_name}</span>
                      {reply.author.is_verified && (
                        <div className="w-3 h-3 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-xs text-white">✓</span>
                        </div>
                      )}
                      {reply.author.is_trusted && <Award className="w-3 h-3 text-yellow-500" />}
                      <span className="text-xs text-gray-500">•</span>
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(reply.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{reply.content}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
