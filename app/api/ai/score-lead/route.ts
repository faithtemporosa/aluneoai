/**
 * API Route: Score a lead using the Lead Scoring Agent
 * POST /api/ai/score-lead
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { LeadScoringAgent } from '@/lib/agents/lead-scoring-agent'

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
    const { leadId, leadIds } = body

    // Handle single lead
    if (leadId) {
      const success = await LeadScoringAgent.processNewLead({
        userId: user.id,
        leadId,
      })

      if (!success) {
        return NextResponse.json(
          { error: 'Failed to score lead' },
          { status: 500 }
        )
      }

      // Get updated lead
      const { data: lead } = await supabase
        .from('leads')
        .select('ai_score, lead_status, enrichment_data')
        .eq('id', leadId)
        .single()

      return NextResponse.json({
        success: true,
        lead: {
          id: leadId,
          score: lead?.ai_score,
          status: lead?.lead_status,
          enrichment: lead?.enrichment_data,
        },
      })
    }

    // Handle batch scoring
    if (leadIds && Array.isArray(leadIds)) {
      const successCount = await LeadScoringAgent.batchScore({
        userId: user.id,
        leadIds,
      })

      return NextResponse.json({
        success: true,
        scoredCount: successCount,
        totalCount: leadIds.length,
      })
    }

    return NextResponse.json(
      { error: 'leadId or leadIds required' },
      { status: 400 }
    )
  } catch (error) {
    console.error('❌ Score lead error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
