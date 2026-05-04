/**
 * Content Generation Agent - Autonomous content creation for all platforms
 * Creates platform-specific posts with brand voice consistency
 */

import { createClient } from '@/lib/supabase/server'
import { ActionQueue } from '@/lib/orchestrator/action-queue'
import { EventBus, EventTypes } from '@/lib/orchestrator/event-bus'
import OpenAI from 'openai'

export type ContentPlatform = 'instagram' | 'linkedin' | 'tiktok' | 'twitter' | 'facebook'
export type ContentStatus = 'draft' | 'review' | 'approved' | 'scheduled' | 'published' | 'rejected'

export interface ContentPost {
  platform: ContentPlatform
  content: string
  hashtags?: string[]
  callToAction?: string
  mediaUrls?: string[]
}

export interface ContentIdea {
  topic: string
  angle: string
  platforms: ContentPlatform[]
  estimatedEngagement: 'low' | 'medium' | 'high'
}

export class ContentGenerationAgent {
  /**
   * Generate content ideas for the week
   */
  static async generateContentIdeas(params: {
    userId: string
    count?: number
    industry?: string
  }): Promise<ContentIdea[]> {
    const { count = 7, industry = 'marketing' } = params

    try {
      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY || '',
      })

      const systemPrompt = `You are a content strategist. Generate engaging content ideas for a ${industry} business.

Focus on:
- Trending topics in ${industry}
- Educational content
- Behind-the-scenes
- Customer success stories
- Industry insights
- How-to guides
- Tips and tricks

For each idea, suggest which platforms would work best.`

      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `Generate ${count} content ideas. Return as JSON array with format:
[{
  "topic": "...",
  "angle": "...",
  "platforms": ["instagram", "linkedin"],
  "estimatedEngagement": "high"
}]`,
          },
        ],
        max_tokens: 1000,
        temperature: 0.8,
      })

      const response = completion.choices[0]?.message?.content || '[]'
      const jsonMatch = response.match(/\[[\s\S]*\]/)

      if (!jsonMatch) {
        throw new Error('Could not extract JSON from response')
      }

      return JSON.parse(jsonMatch[0])
    } catch (error) {
      console.error('❌ Content idea generation error:', error)
      return this.fallbackIdeas()
    }
  }

  /**
   * Generate a post for a specific platform
   */
  static async generatePost(params: {
    userId: string
    platform: ContentPlatform
    topic?: string
    idea?: string
    brandVoice?: string
  }): Promise<ContentPost> {
    const { platform, topic, idea, brandVoice = 'professional and friendly' } = params

    try {
      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY || '',
      })

      const platformGuidelines = this.getPlatformGuidelines(platform)

      const systemPrompt = `You are a social media content creator.

Platform: ${platform}
Brand Voice: ${brandVoice}

${platformGuidelines}

Create engaging, authentic content that drives engagement.`

      const userPrompt = topic || idea
        ? `Create a ${platform} post about: ${topic || idea}`
        : `Create an engaging ${platform} post for a marketing/agency business`

      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `${userPrompt}

Return as JSON:
{
  "content": "...",
  "hashtags": ["tag1", "tag2"],
  "callToAction": "..."
}`,
          },
        ],
        max_tokens: 500,
        temperature: 0.7,
      })

      const response = completion.choices[0]?.message?.content || '{}'
      const jsonMatch = response.match(/\{[\s\S]*\}/)

      if (!jsonMatch) {
        throw new Error('Could not extract JSON from response')
      }

      const generated = JSON.parse(jsonMatch[0])

      return {
        platform,
        content: generated.content || 'Content generation failed',
        hashtags: generated.hashtags || [],
        callToAction: generated.callToAction,
      }
    } catch (error) {
      console.error('❌ Post generation error:', error)
      return this.fallbackPost(platform)
    }
  }

  /**
   * Create and schedule content for the day
   */
  static async generateDailyContent(params: {
    userId: string
    platforms: ContentPlatform[]
  }): Promise<number> {
    try {
      const supabase = await createClient()
      let createdCount = 0

      for (const platform of params.platforms) {
        // Generate post
        const post = await this.generatePost({
          userId: params.userId,
          platform,
        })

        // Store in database
        const { data, error } = await supabase
          .from('content_posts')
          .insert({
            user_id: params.userId,
            platform,
            content: post.content,
            status: 'review', // Requires review before publishing
            ai_generated: true,
            tags: post.hashtags || [],
            scheduled_for: this.getOptimalPostTime(platform),
          })
          .select('id')
          .single()

        if (error || !data) {
          console.error(`❌ Failed to store ${platform} post:`, error)
          continue
        }

        // Create AI action for review
        await ActionQueue.create({
          userId: params.userId,
          module: 'content',
          actionType: 'content_generated',
          description: `Generated ${platform} post: "${post.content.substring(0, 50)}..."`,
          payload: {
            postId: data.id,
            platform,
            content: post.content,
            hashtags: post.hashtags,
          },
          riskLevel: 'low', // Content generation is low risk with review
        })

        createdCount++
      }

      // Emit event
      await EventBus.emit({
        userId: params.userId,
        eventType: EventTypes.CONTENT_GENERATED,
        sourceModule: 'content',
        targetModules: ['tasks'],
        data: {
          count: createdCount,
          platforms: params.platforms,
        },
      })

      console.log(`✅ Generated ${createdCount} content posts`)
      return createdCount
    } catch (error) {
      console.error('❌ Daily content generation error:', error)
      return 0
    }
  }

  /**
   * Repurpose existing content for other platforms
   */
  static async repurposeContent(params: {
    userId: string
    originalPostId: string
    targetPlatforms: ContentPlatform[]
  }): Promise<number> {
    try {
      const supabase = await createClient()

      // Get original post
      const { data: original, error } = await supabase
        .from('content_posts')
        .select('*')
        .eq('id', params.originalPostId)
        .single()

      if (error || !original) {
        console.error('❌ Original post not found:', error)
        return 0
      }

      let repurposedCount = 0

      for (const platform of params.targetPlatforms) {
        if (platform === original.platform) continue

        // Generate platform-specific version
        const repurposed = await this.generatePost({
          userId: params.userId,
          platform,
          idea: original.content,
        })

        // Store repurposed content
        const { error: insertError } = await supabase
          .from('content_posts')
          .insert({
            user_id: params.userId,
            platform,
            content: repurposed.content,
            status: 'review',
            ai_generated: true,
            source_idea: `Repurposed from ${original.platform} post`,
            tags: repurposed.hashtags || [],
          })

        if (!insertError) {
          repurposedCount++
        }
      }

      console.log(`✅ Repurposed content to ${repurposedCount} platforms`)
      return repurposedCount
    } catch (error) {
      console.error('❌ Content repurposing error:', error)
      return 0
    }
  }

  /**
   * Get platform-specific content guidelines
   */
  private static getPlatformGuidelines(platform: ContentPlatform): string {
    const guidelines = {
      instagram: `
- Max 2,200 characters
- Use 5-10 relevant hashtags
- Include strong visual hook
- Emoji-friendly
- End with engaging question or CTA`,

      linkedin: `
- Professional tone
- 1,300 characters optimal (can go to 3,000)
- Use 3-5 hashtags
- Share insights, not promotions
- Include personal story or data`,

      twitter: `
- Max 280 characters
- Be concise and punchy
- Use 1-2 hashtags max
- Include CTA or question
- Thread if needed`,

      tiktok: `
- Short, snappy script
- Hook in first 3 seconds
- Include trending sounds/hashtags
- Call to action at end
- Conversational tone`,

      facebook: `
- Can be longer (up to 63,206 characters)
- Mix of personal and professional
- Emoji usage okay
- Encourage comments
- Share stories and experiences`,
    }

    return guidelines[platform] || 'Create engaging content for this platform'
  }

  /**
   * Get optimal posting time for platform
   */
  private static getOptimalPostTime(platform: ContentPlatform): string {
    const now = new Date()
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Platform-specific optimal times (simplified)
    const hours = {
      instagram: 11, // 11 AM
      linkedin: 9,   // 9 AM
      twitter: 12,   // 12 PM
      tiktok: 18,    // 6 PM
      facebook: 13,  // 1 PM
    }

    tomorrow.setHours(hours[platform] || 10, 0, 0, 0)
    return tomorrow.toISOString()
  }

  /**
   * Fallback content ideas when AI is unavailable
   */
  private static fallbackIdeas(): ContentIdea[] {
    return [
      {
        topic: 'Industry Trends',
        angle: 'Share the latest trends in your industry',
        platforms: ['linkedin', 'twitter'],
        estimatedEngagement: 'medium',
      },
      {
        topic: 'Behind the Scenes',
        angle: 'Show your team and process',
        platforms: ['instagram', 'facebook'],
        estimatedEngagement: 'high',
      },
      {
        topic: 'Quick Tips',
        angle: 'Share actionable advice',
        platforms: ['twitter', 'tiktok'],
        estimatedEngagement: 'medium',
      },
    ]
  }

  /**
   * Fallback post when AI is unavailable
   */
  private static fallbackPost(platform: ContentPlatform): ContentPost {
    return {
      platform,
      content: `We're committed to helping businesses grow. Follow us for insights, tips, and updates! 🚀`,
      hashtags: ['business', 'growth', 'marketing'],
      callToAction: 'Follow for more!',
    }
  }
}
