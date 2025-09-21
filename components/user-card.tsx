"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, UserPlus, UserCheck, Award, BookOpen } from "lucide-react"

interface UserCardProps {
  user: {
    id: string
    display_name: string
    bio?: string
    avatar_url?: string
    is_verified: boolean
    is_trusted: boolean
    follower_count: number
    following_count: number
    reputation_score: number
    current_learning_topic?: string
  }
  currentUserId?: string
  isFollowing?: boolean
  onFollowChange?: (userId: string, isFollowing: boolean) => void
}

export function UserCard({ user, currentUserId, isFollowing = false, onFollowChange }: UserCardProps) {
  const [loading, setLoading] = useState(false)
  const [following, setFollowing] = useState(isFollowing)

  const handleFollowToggle = async () => {
    if (!currentUserId || currentUserId === user.id) return

    setLoading(true)
    const supabase = createClient()

    try {
      if (following) {
        // Unfollow
        await supabase.from("follows").delete().eq("follower_id", currentUserId).eq("following_id", user.id)
      } else {
        // Follow
        await supabase.from("follows").insert({
          follower_id: currentUserId,
          following_id: user.id,
        })
      }

      setFollowing(!following)
      onFollowChange?.(user.id, !following)
    } catch (error) {
      console.error("Error toggling follow:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="shadow-sm border-0 shadow-lg hover:shadow-xl transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="relative">
            <Avatar className="w-12 h-12">
              <AvatarImage src={user.avatar_url || "/placeholder.svg"} alt={user.display_name} />
              <AvatarFallback className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                {user.display_name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {user.is_verified && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                <span className="text-xs text-white">✓</span>
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-900 truncate">{user.display_name}</h3>
              {user.is_trusted && (
                <Badge variant="secondary" className="bg-yellow-50 text-yellow-700 border-yellow-200 text-xs">
                  <Award className="w-3 h-3 mr-1" />
                  Trusted
                </Badge>
              )}
            </div>

            {user.bio && <p className="text-sm text-gray-600 mb-2 line-clamp-2">{user.bio}</p>}

            {user.current_learning_topic && (
              <div className="flex items-center gap-1 mb-2">
                <BookOpen className="w-3 h-3 text-blue-500" />
                <span className="text-xs text-blue-600">Learning {user.current_learning_topic}</span>
              </div>
            )}

            <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {user.follower_count} followers
              </span>
              <span>{user.following_count} following</span>
              <span className="flex items-center gap-1">
                <Award className="w-3 h-3" />
                {user.reputation_score} rep
              </span>
            </div>

            {currentUserId && currentUserId !== user.id && (
              <Button
                size="sm"
                variant={following ? "outline" : "default"}
                onClick={handleFollowToggle}
                disabled={loading}
                className={`h-8 ${
                  following
                    ? "text-gray-700 hover:text-red-600 hover:border-red-300"
                    : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                }`}
              >
                {loading ? (
                  "..."
                ) : following ? (
                  <>
                    <UserCheck className="w-3 h-3 mr-1" />
                    Following
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3 h-3 mr-1" />
                    Follow
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
