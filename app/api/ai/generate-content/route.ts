/**
 * API Route: Generate content for social media
 * POST /api/ai/generate-content
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ContentGenerationAgent } from '@/lib/agents/content-generation-agent'
import type { ContentPlatform } from '@/lib/agents/content-generation-agent'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { action, platform, platforms, topic, idea, postId } = body

    // Generate single post
    if (action === 'generate' && platform) {
      const post = await ContentGenerationAgent.generatePost({
        userId: user.id,
        platform: platform as ContentPlatform,
        topic,
        idea,
      })

      return NextResponse.json({ success: true, post })
    }

    // Generate daily content for multiple platforms
    if (action === 'daily' && platforms) {
      const count = await ContentGenerationAgent.generateDailyContent({
        userId: user.id,
        platforms: platforms as ContentPlatform[],
      })

      return NextResponse.json({
        success: true,
        message: `Generated ${count} posts`,
        count,
      })
    }

    // Repurpose existing content
    if (action === 'repurpose' && postId && platforms) {
      const count = await ContentGenerationAgent.repurposeContent({
        userId: user.id,
        originalPostId: postId,
        targetPlatforms: platforms as ContentPlatform[],
      })

      return NextResponse.json({
        success: true,
        message: `Repurposed to ${count} platforms`,
        count,
      })
    }

    // Generate content ideas
    if (action === 'ideas') {
      const ideas = await ContentGenerationAgent.generateContentIdeas({
        userId: user.id,
        count: 7,
      })

      return NextResponse.json({ success: true, ideas })
    }

    return NextResponse.json(
      { error: 'Invalid action or missing parameters' },
      { status: 400 }
    )
  } catch (error) {
    console.error('❌ Generate content error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
