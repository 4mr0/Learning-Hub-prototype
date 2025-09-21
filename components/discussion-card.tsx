"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowUp, ArrowDown, MessageCircle, Clock, Pin, Award } from "lucide-react"
import Link from "next/link"

interface DiscussionCardProps {
  discussion: {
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
  currentUserId?: string
  userVote?: "upvote" | "downvote" | null
  onVoteChange?: (discussionId: string, voteType: "upvote" | "downvote" | null) => void
}

export function DiscussionCard({ discussion, currentUserId, userVote, onVoteChange }: DiscussionCardProps) {
  const [loading, setLoading] = useState(false)
  const [currentVote, setCurrentVote] = useState<"upvote" | "downvote" | null>(userVote || null)
  const [upvotes, setUpvotes] = useState(discussion.upvotes)
  const [downvotes, setDownvotes] = useState(discussion.downvotes)

  const handleVote = async (voteType: "upvote" | "downvote") => {
    if (!currentUserId || loading) return

    setLoading(true)
    const supabase = createClient()

    try {
      const newVote = currentVote === voteType ? null : voteType

      if (currentVote) {
        // Remove existing vote
        await supabase
          .from("votes")
          .delete()
          .eq("user_id", currentUserId)
          .eq("target_type", "discussion")
          .eq("target_id", discussion.id)
      }

      if (newVote) {
        // Add new vote
        await supabase.from("votes").insert({
          user_id: currentUserId,
          target_type: "discussion",
          target_id: discussion.id,
          vote_type: newVote,
        })
      }

      // Update local state
      let newUpvotes = upvotes
      let newDownvotes = downvotes

      if (currentVote === "upvote") newUpvotes--
      if (currentVote === "downvote") newDownvotes--
      if (newVote === "upvote") newUpvotes++
      if (newVote === "downvote") newDownvotes++

      setCurrentVote(newVote)
      setUpvotes(newUpvotes)
      setDownvotes(newDownvotes)
      onVoteChange?.(discussion.id, newVote)
    } catch (error) {
      console.error("Error voting:", error)
    } finally {
      setLoading(false)
    }
  }

  const timeAgo = new Date(discussion.created_at).toLocaleDateString()

  return (
    <Card className="shadow-sm border-0 shadow-lg hover:shadow-xl transition-shadow">
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Voting Section */}
          <div className="flex flex-col items-center gap-1 text-gray-500">
            <Button
              variant="ghost"
              size="sm"
              className={`h-8 w-8 p-0 ${
                currentVote === "upvote" ? "text-green-600 bg-green-50" : "hover:text-green-600"
              }`}
              onClick={() => handleVote("upvote")}
              disabled={loading || !currentUserId}
            >
              <ArrowUp className="w-4 h-4" />
            </Button>
            <span className="text-sm font-medium">{upvotes - downvotes}</span>
            <Button
              variant="ghost"
              size="sm"
              className={`h-8 w-8 p-0 ${currentVote === "downvote" ? "text-red-600 bg-red-50" : "hover:text-red-600"}`}
              onClick={() => handleVote("downvote")}
              disabled={loading || !currentUserId}
            >
              <ArrowDown className="w-4 h-4" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {discussion.is_pinned && <Pin className="w-4 h-4 text-blue-600" />}
              <Badge variant="outline" className="text-xs">
                {discussion.topic}
              </Badge>
              <div className="flex items-center gap-2">
                <Avatar className="w-5 h-5">
                  <AvatarImage src={discussion.author.avatar_url || "/placeholder.svg"} />
                  <AvatarFallback className="text-xs bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                    {discussion.author.display_name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs text-gray-600">{discussion.author.display_name}</span>
                {discussion.author.is_verified && (
                  <div className="w-3 h-3 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-xs text-white">✓</span>
                  </div>
                )}
                {discussion.author.is_trusted && <Award className="w-3 h-3 text-yellow-500" />}
              </div>
              <span className="text-xs text-gray-500">•</span>
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {timeAgo}
              </span>
            </div>

            <Link href={`/dashboard/discussions/${discussion.id}`}>
              <h3 className="font-semibold text-gray-900 mb-2 hover:text-blue-600 cursor-pointer line-clamp-2">
                {discussion.title}
              </h3>
            </Link>

            <p className="text-sm text-gray-600 mb-3 line-clamp-3">{discussion.content}</p>

            <div className="flex items-center gap-4">
              <Link href={`/dashboard/discussions/${discussion.id}`}>
                <Button variant="ghost" size="sm" className="h-8 text-gray-500 hover:text-gray-700">
                  <MessageCircle className="w-4 h-4 mr-1" />
                  {discussion.reply_count} replies
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
