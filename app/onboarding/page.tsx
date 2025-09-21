"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { AIChat } from "@/components/ai-chat"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, BookOpen } from "lucide-react"

export default function OnboardingPage() {
  const [selectedTopic, setSelectedTopic] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleTopicSelected = (topic: string) => {
    setSelectedTopic(topic)
  }

  const handleContinue = async () => {
    if (!selectedTopic) return

    setIsLoading(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        // Update user's current learning topic
        await supabase.from("profiles").update({ current_learning_topic: selectedTopic }).eq("id", user.id)
      }

      router.push("/dashboard")
    } catch (error) {
      console.error("Error updating topic:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full mx-auto mb-4 flex items-center justify-center">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to EduHub</h1>
            <p className="text-lg text-gray-600">Let's discover what you'd like to learn today</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* AI Chat */}
            <Card className="shadow-xl border-0 h-[600px]">
              <AIChat onTopicSelected={handleTopicSelected} className="h-full" />
            </Card>

            {/* Topic Selection & Continue */}
            <div className="space-y-6">
              <Card className="shadow-xl border-0">
                <CardHeader>
                  <CardTitle className="text-xl text-gray-900">Your Learning Journey</CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedTopic ? (
                    <div className="space-y-4">
                      <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                        <h3 className="font-semibold text-blue-900 mb-2">Selected Topic</h3>
                        <p className="text-blue-800 capitalize">{selectedTopic}</p>
                      </div>

                      <Button
                        onClick={handleContinue}
                        disabled={isLoading}
                        className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg"
                      >
                        {isLoading ? (
                          "Setting up your dashboard..."
                        ) : (
                          <>
                            Continue to Dashboard
                            <ArrowRight className="w-5 h-5 ml-2" />
                          </>
                        )}
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <BookOpen className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-gray-600">
                        Chat with our AI assistant to discover what you'd like to learn. Once you select a topic, you
                        can continue to your personalized dashboard.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Popular Topics */}
              <Card className="shadow-xl border-0">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-900">Popular Topics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2">
                    {["Programming", "Data Science", "Design", "Business", "Languages", "Science", "Art", "Music"].map(
                      (topic) => (
                        <Button
                          key={topic}
                          variant="outline"
                          size="sm"
                          className="justify-start h-9 text-sm bg-transparent"
                          onClick={() => handleTopicSelected(topic.toLowerCase())}
                        >
                          {topic}
                        </Button>
                      ),
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
