/**
 * API Route: Get AI actions for review queue
 * GET /api/ai/actions
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ActionQueue } from '@/lib/orchestrator/action-queue'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'pending', 'recent', 'stats'
    const module = searchParams.get('module')
    const limit = parseInt(searchParams.get('limit') || '20')

    if (type === 'pending') {
      const actions = await ActionQueue.getPendingReview({
        userId: user.id,
        module: module || undefined,
        limit,
      })

      return NextResponse.json({ actions })
    }

    if (type === 'recent') {
      const actions = await ActionQueue.getRecent({
        userId: user.id,
        limit,
      })

      return NextResponse.json({ actions })
    }

    if (type === 'stats') {
      const period = (searchParams.get('period') as 'today' | 'week' | 'month') || 'today'
      const stats = await ActionQueue.getStats({
        userId: user.id,
        period,
      })

      return NextResponse.json({ stats })
    }

    return NextResponse.json(
      { error: 'Invalid type parameter' },
      { status: 400 }
    )
  } catch (error) {
    console.error('❌ Get actions error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/ai/actions - Approve or reject an action
 */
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
    const { actionId, decision, reason } = body // decision: 'approve' | 'reject'

    if (!actionId || !decision) {
      return NextResponse.json(
        { error: 'actionId and decision required' },
        { status: 400 }
      )
    }

    if (decision === 'approve') {
      const success = await ActionQueue.approve({
        actionId,
        userId: user.id,
        reviewerId: user.id,
      })

      return NextResponse.json({ success })
    }

    if (decision === 'reject') {
      const success = await ActionQueue.reject({
        actionId,
        userId: user.id,
        reviewerId: user.id,
        reason,
      })

      return NextResponse.json({ success })
    }

    return NextResponse.json(
      { error: 'Invalid decision' },
      { status: 400 }
    )
  } catch (error) {
    console.error('❌ Action decision error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
