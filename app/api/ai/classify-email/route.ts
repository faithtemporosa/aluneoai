/**
 * API Route: Classify an incoming email
 * POST /api/ai/classify-email
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { InboxClassificationAgent } from '@/lib/agents/inbox-classification-agent'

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
    const { senderEmail, senderName, subject, emailBody, leadId } = body

    if (!senderEmail || !subject || !emailBody) {
      return NextResponse.json(
        { error: 'senderEmail, subject, and emailBody are required' },
        { status: 400 }
      )
    }

    // Process the email
    const messageId = await InboxClassificationAgent.processIncomingEmail({
      userId: user.id,
      senderEmail,
      senderName,
      subject,
      body: emailBody,
      leadId,
    })

    if (!messageId) {
      return NextResponse.json(
        { error: 'Failed to process email' },
        { status: 500 }
      )
    }

    // Get the processed message
    const { data: message } = await supabase
      .from('inbox_messages')
      .select('*')
      .eq('id', messageId)
      .single()

    return NextResponse.json({
      success: true,
      message: {
        id: messageId,
        category: message?.category,
        sentiment: message?.sentiment,
        summary: message?.ai_summary,
        suggestedReply: message?.ai_suggested_reply,
        requiresReview: message?.requires_review,
      },
    })
  } catch (error) {
    console.error('❌ Classify email error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
