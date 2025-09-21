"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import {
  BookOpen,
  MessageCircle,
  Users,
  TrendingUp,
  Settings,
  LogOut,
  Bot,
  ExternalLink,
  Hash,
  MessageSquare,
  User,
} from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface DashboardLayoutProps {
  children: React.ReactNode
  activeTab: "ai-chat" | "reddit" | "discussions" | "chats"
  userProfile?: {
    id: string
    display_name: string
    email: string
    current_learning_topic: string
    is_verified: boolean
    is_trusted: boolean
    avatar_url?: string
  }
}

export function DashboardLayout({ children, activeTab, userProfile }: DashboardLayoutProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleSignOut = async () => {
    setIsLoading(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
  }

  const tabs = [
    {
      id: "ai-chat" as const,
      label: "AI Chat",
      icon: Bot,
      href: "/dashboard",
    },
    {
      id: "reddit" as const,
      label: "Reddit",
      icon: ExternalLink,
      href: "/dashboard/reddit",
    },
    {
      id: "discussions" as const,
      label: "Discussions",
      icon: MessageSquare,
      href: "/dashboard/discussions",
    },
    {
      id: "chats" as const,
      label: "Chats",
      icon: MessageCircle,
      href: "/dashboard/chats",
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">EduHub</h1>
              {userProfile?.current_learning_topic && (
                <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                  Learning: {userProfile.current_learning_topic}
                </Badge>
              )}
            </div>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={userProfile?.avatar_url || "/placeholder.svg"} alt={userProfile?.display_name} />
                    <AvatarFallback className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                      {userProfile?.display_name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {userProfile?.is_verified && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                      <span className="text-xs text-white">✓</span>
                    </div>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium">{userProfile?.display_name}</p>
                    <p className="w-[200px] truncate text-sm text-muted-foreground">{userProfile?.email}</p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/users">
                    <Users className="mr-2 h-4 w-4" />
                    Discover Users
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleSignOut} disabled={isLoading}>
                  <LogOut className="mr-2 h-4 w-4" />
                  {isLoading ? "Signing out..." : "Sign out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 border-b">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <Link key={tab.id} href={tab.href}>
                  <Button
                    variant="ghost"
                    className={`h-12 px-4 rounded-none border-b-2 transition-colors ${
                      isActive
                        ? "border-blue-600 text-blue-600 bg-blue-50"
                        : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {tab.label}
                  </Button>
                </Link>
              )
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Trending Topics */}
              <div className="bg-white rounded-lg shadow-sm border p-4">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-orange-500" />
                  <h3 className="font-semibold text-gray-900">Trending Topics</h3>
                </div>
                <div className="space-y-2">
                  {[
                    "Machine Learning",
                    "React 19",
                    "Python Data Science",
                    "UI/UX Design",
                    "Blockchain",
                    "DevOps",
                    "Mobile Development",
                    "Cybersecurity",
                  ].map((topic) => (
                    <Button
                      key={topic}
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start h-8 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                    >
                      <Hash className="w-3 h-3 mr-2" />
                      {topic}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Popular Skills */}
              <div className="bg-white rounded-lg shadow-sm border p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5 text-green-500" />
                  <h3 className="font-semibold text-gray-900">Popular Skills</h3>
                </div>
                <div className="space-y-2">
                  {[
                    { skill: "JavaScript", learners: "12.5k" },
                    { skill: "Python", learners: "10.2k" },
                    { skill: "React", learners: "8.7k" },
                    { skill: "Node.js", learners: "6.3k" },
                    { skill: "TypeScript", learners: "5.9k" },
                  ].map((item) => (
                    <div key={item.skill} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">{item.skill}</span>
                      <span className="text-gray-500">{item.learners}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">{children}</div>
        </div>
      </main>
    </div>
  )
}
