"use client"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Send, Bot, User, Sparkles, BookOpen, Target, Clock } from "lucide-react"
import { useEffect, useRef } from "react"

interface AIChatProps {
  onTopicSelected?: (topic: string) => void
  className?: string
}

export function AIChat({ onTopicSelected, className }: AIChatProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    transport: new DefaultChatTransport({ api: "/api/ai-chat" }),
    initialMessages: [
      {
        id: "welcome",
        role: "assistant",
        content:
          "Hi! I'm your AI learning assistant. I can help you discover new topics, create personalized learning paths, and find the perfect resources for your interests. What would you like to learn today?",
      },
    ],
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Extract potential topics from messages
  const extractTopics = (content: string) => {
    const topicKeywords = [
      "programming",
      "javascript",
      "python",
      "react",
      "web development",
      "data science",
      "machine learning",
      "ai",
      "design",
      "ui/ux",
      "business",
      "marketing",
      "finance",
      "languages",
      "spanish",
      "french",
      "science",
      "physics",
      "chemistry",
      "biology",
      "mathematics",
      "art",
      "music",
      "photography",
      "writing",
      "history",
    ]

    return topicKeywords.filter((topic) => content.toLowerCase().includes(topic.toLowerCase())).slice(0, 3)
  }

  const renderToolResult = (toolInvocation: any) => {
    if (toolInvocation.toolName === "getLearningResources") {
      const result = toolInvocation.result
      return (
        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span className="font-medium text-blue-900">Learning Resources for {result.topic}</span>
          </div>
          <div className="space-y-1">
            {result.resources.map((resource: string, index: number) => (
              <div key={index} className="text-sm text-blue-800 bg-white p-2 rounded border">
                {resource}
              </div>
            ))}
          </div>
          <p className="text-xs text-blue-600 mt-2">
            Found {result.totalFound} resources • Level: {result.level}
          </p>
        </div>
      )
    }

    if (toolInvocation.toolName === "createLearningPath") {
      const result = toolInvocation.result
      return (
        <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-green-600" />
            <span className="font-medium text-green-900">Learning Path: {result.topic}</span>
          </div>
          <div className="space-y-2">
            {result.path.map((phase: string, index: number) => (
              <div key={index} className="flex items-start gap-2">
                <div className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                  {index + 1}
                </div>
                <div className="text-sm text-green-800 bg-white p-2 rounded border flex-1">{phase}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs text-green-600">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {result.timeframe} • {result.estimatedHoursPerWeek}h/week
            </div>
            <div>Experience: {result.experience}</div>
          </div>
        </div>
      )
    }

    return null
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">AI Learning Assistant</h3>
          <p className="text-sm text-gray-600">Powered by real AI • Get personalized learning paths</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            {message.role === "assistant" && (
              <Avatar className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600">
                <AvatarFallback>
                  <Bot className="w-4 h-4 text-white" />
                </AvatarFallback>
              </Avatar>
            )}

            <Card
              className={`max-w-[80%] ${
                message.role === "user"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                  : "bg-white border-gray-200"
              }`}
            >
              <CardContent className="p-3">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>

                {/* Render tool results */}
                {message.toolInvocations?.map((toolInvocation, index) => (
                  <div key={index}>{toolInvocation.state === "result" && renderToolResult(toolInvocation)}</div>
                ))}

                {/* Topic suggestion buttons */}
                {message.role === "assistant" && onTopicSelected && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {extractTopics(message.content).map((topic) => (
                      <Button
                        key={topic}
                        variant="outline"
                        size="sm"
                        className="text-xs h-7 bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                        onClick={() => onTopicSelected(topic)}
                      >
                        Learn {topic}
                      </Button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {message.role === "user" && (
              <Avatar className="w-8 h-8 bg-gray-100">
                <AvatarFallback>
                  <User className="w-4 h-4 text-gray-600" />
                </AvatarFallback>
              </Avatar>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 justify-start">
            <Avatar className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600">
              <AvatarFallback>
                <Bot className="w-4 h-4 text-white" />
              </AvatarFallback>
            </Avatar>
            <Card className="bg-white border-gray-200">
              <CardContent className="p-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t bg-gray-50">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={input}
            onChange={handleInputChange}
            placeholder="Ask me about what you'd like to learn..."
            className="flex-1 h-10"
            disabled={isLoading}
          />
          <Button
            type="submit"
            size="sm"
            className="h-10 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            disabled={isLoading || !input.trim()}
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  )
}
