import { groq } from "@ai-sdk/groq"
import { convertToModelMessages, streamText, type UIMessage, tool } from "ai"
import { z } from "zod"

export const maxDuration = 30

// Learning resource tool
const getLearningResourcesTool = tool({
  description: "Get learning resources for a specific topic",
  inputSchema: z.object({
    topic: z.string().describe("The learning topic to find resources for"),
    level: z.enum(["beginner", "intermediate", "advanced"]).describe("The difficulty level"),
    format: z.enum(["video", "article", "course", "book", "practice"]).optional().describe("Preferred resource format"),
  }),
  execute: async ({ topic, level, format }) => {
    // Simulate learning resource database
    const resources = {
      beginner: {
        video: [
          `"${topic} Fundamentals" - 2 hour comprehensive video course`,
          `"Getting Started with ${topic}" - Interactive tutorial series`,
        ],
        article: [
          `"Complete ${topic} Guide for Beginners" - Step-by-step article`,
          `"${topic} Basics Explained" - Visual learning guide`,
        ],
        course: [
          `"${topic} Bootcamp" - 6-week structured course`,
          `"Introduction to ${topic}" - Self-paced online course`,
        ],
        book: [
          `"Learning ${topic}: A Beginner's Guide" - Comprehensive textbook`,
          `"${topic} Made Simple" - Easy-to-follow handbook`,
        ],
        practice: [
          `${topic} Practice Exercises - 50+ hands-on challenges`,
          `Interactive ${topic} Playground - Learn by doing`,
        ],
      },
      intermediate: {
        video: [
          `"Advanced ${topic} Techniques" - Expert-level tutorials`,
          `"${topic} Deep Dive" - Technical implementation videos`,
        ],
        article: [
          `"Mastering ${topic}" - Advanced concepts and patterns`,
          `"${topic} Best Practices" - Industry standards guide`,
        ],
        course: [
          `"Professional ${topic} Development" - 12-week intensive program`,
          `"${topic} Specialization" - Advanced certification track`,
        ],
        book: [
          `"${topic} in Action" - Real-world applications`,
          `"Advanced ${topic} Patterns" - Expert-level reference`,
        ],
        practice: [
          `${topic} Advanced Projects - Portfolio-worthy challenges`,
          `${topic} Code Reviews - Learn from expert solutions`,
        ],
      },
      advanced: {
        video: [
          `"${topic} Architecture Patterns" - System design videos`,
          `"Scaling ${topic}" - Enterprise-level implementations`,
        ],
        article: [
          `"${topic} Research Papers" - Latest academic findings`,
          `"${topic} Case Studies" - Real-world success stories`,
        ],
        course: [
          `"${topic} Leadership Track" - Teaching and mentoring others`,
          `"${topic} Innovation Lab" - Cutting-edge research`,
        ],
        book: [
          `"${topic} at Scale" - Enterprise architecture guide`,
          `"The Future of ${topic}" - Emerging trends and technologies`,
        ],
        practice: [
          `${topic} Open Source Contributions - Real project experience`,
          `${topic} Consulting Projects - Client-facing challenges`,
        ],
      },
    }

    const levelResources = resources[level]
    if (format && levelResources[format]) {
      return {
        topic,
        level,
        format,
        resources: levelResources[format],
        totalFound: levelResources[format].length,
      }
    }

    // Return all formats if no specific format requested
    const allResources = Object.entries(levelResources).flatMap(([fmt, res]) =>
      res.map((r) => `[${fmt.toUpperCase()}] ${r}`),
    )

    return {
      topic,
      level,
      resources: allResources.slice(0, 6), // Limit to 6 resources
      totalFound: allResources.length,
    }
  },
})

// Learning path tool
const createLearningPathTool = tool({
  description: "Create a personalized learning path for a topic",
  inputSchema: z.object({
    topic: z.string().describe("The main topic to learn"),
    timeframe: z.enum(["1-week", "1-month", "3-months", "6-months"]).describe("Available time to learn"),
    experience: z
      .enum(["complete-beginner", "some-experience", "intermediate", "advanced"])
      .describe("Current experience level"),
  }),
  execute: async ({ topic, timeframe, experience }) => {
    const paths = {
      "1-week": {
        "complete-beginner": [
          `Day 1-2: ${topic} fundamentals and core concepts`,
          `Day 3-4: Basic ${topic} hands-on practice`,
          `Day 5-6: Simple ${topic} project implementation`,
          `Day 7: Review and next steps planning`,
        ],
        "some-experience": [
          `Day 1-2: Advanced ${topic} concepts and best practices`,
          `Day 3-5: Intermediate ${topic} project development`,
          `Day 6-7: Code review and optimization techniques`,
        ],
      },
      "1-month": {
        "complete-beginner": [
          `Week 1: ${topic} fundamentals and environment setup`,
          `Week 2: Core ${topic} concepts and basic exercises`,
          `Week 3: First ${topic} project - guided tutorial`,
          `Week 4: Independent ${topic} project and portfolio building`,
        ],
        "some-experience": [
          `Week 1: Advanced ${topic} patterns and architecture`,
          `Week 2: Complex ${topic} project planning and development`,
          `Week 3: ${topic} testing, debugging, and optimization`,
          `Week 4: ${topic} deployment and production considerations`,
        ],
      },
      "3-months": {
        "complete-beginner": [
          `Month 1: ${topic} foundations - syntax, concepts, and basic projects`,
          `Month 2: ${topic} intermediate skills - frameworks, tools, and larger projects`,
          `Month 3: ${topic} specialization - choose focus area and build portfolio`,
        ],
        intermediate: [
          `Month 1: Advanced ${topic} concepts and system design`,
          `Month 2: ${topic} specialization and industry best practices`,
          `Month 3: ${topic} leadership skills and teaching others`,
        ],
      },
    }

    const path = paths[timeframe]?.[experience] ||
      paths[timeframe]?.["complete-beginner"] || [
        `Phase 1: Learn ${topic} fundamentals`,
        `Phase 2: Practice with ${topic} projects`,
        `Phase 3: Master advanced ${topic} concepts`,
        `Phase 4: Build ${topic} portfolio`,
      ]

    return {
      topic,
      timeframe,
      experience,
      path,
      totalPhases: path.length,
      estimatedHoursPerWeek: timeframe === "1-week" ? 20 : timeframe === "1-month" ? 10 : 8,
    }
  },
})

export async function POST(req: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json()

    const result = streamText({
      model: groq("llama-3.3-70b-versatile"),
      messages: convertToModelMessages(messages),
      system: `You are an expert AI learning assistant for an educational platform. Your role is to:

1. Help users discover learning topics and create personalized learning paths
2. Provide specific, actionable learning resources and recommendations
3. Adapt to different learning styles and experience levels
4. Encourage continuous learning and skill development
5. Connect learning topics to real-world applications and career opportunities

Key behaviors:
- Always be encouraging and supportive
- Ask clarifying questions to better understand user needs
- Provide specific, practical advice rather than generic responses
- Suggest concrete next steps and resources
- Help users break down complex topics into manageable chunks
- Connect learning to career goals and practical applications

When users express interest in a topic, use the available tools to:
- Get specific learning resources using getLearningResourcesTool
- Create personalized learning paths using createLearningPathTool

Be conversational, helpful, and focus on actionable guidance that helps users succeed in their learning journey.`,
      tools: {
        getLearningResources: getLearningResourcesTool,
        createLearningPath: createLearningPathTool,
      },
      maxSteps: 3,
      temperature: 0.7,
    })

    return result.toUIMessageStreamResponse()
  } catch (error) {
    console.error("AI Chat Error:", error)
    return new Response("Sorry, I encountered an error. Please try again.", {
      status: 500,
      headers: {
        "Content-Type": "text/plain",
      },
    })
  }
}
