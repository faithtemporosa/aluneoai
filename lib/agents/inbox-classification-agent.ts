/**
 * Inbox Classification Agent - Autonomous email classification and response
 * Categorizes emails, detects sentiment, and generates auto-replies
 */

import { createClient } from '@/lib/supabase/server'
import { ActionQueue } from '@/lib/orchestrator/action-queue'
import { EventBus, EventTypes } from '@/lib/orchestrator/event-bus'
import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'

export type EmailCategory = 'lead' | 'client' | 'support' | 'spam' | 'campaign' | 'uncategorized'
export type EmailSentiment = 'positive' | 'neutral' | 'negative' | 'urgent'

export interface ClassificationResult {
  category: EmailCategory
  sentiment: EmailSentiment
  summary: string
  suggestedReply?: string
  opportunityDetected: boolean
  requiresReview: boolean
  confidence: number
}

export class InboxClassificationAgent {
  /**
   * Classify an incoming email using AI
   */
  static async classifyEmail(params: {
    userId: string
    senderEmail: string
    senderName?: string
    subject: string
    body: string
  }): Promise<ClassificationResult> {
    const { subject, body, senderEmail } = params

    // Use Claude for classification (fast and accurate)
    try {
      const anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY || '',
      })

      const prompt = `Analyze this email and provide a classification:

FROM: ${senderEmail}
SUBJECT: ${subject}
BODY: ${body}

Classify this email with:
1. Category: lead, client, support, spam, campaign, or uncategorized
2. Sentiment: positive, neutral, negative, or urgent
3. Summary: One sentence summary
4. Opportunity: true if this could lead to revenue
5. Requires Review: true if human should see this
6. Confidence: 0-100

Respond in JSON format:
{
  "category": "...",
  "sentiment": "...",
  "summary": "...",
  "opportunityDetected": true/false,
  "requiresReview": true/false,
  "confidence": 0-100
}`

      const message = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 500,
        messages: [{ role: 'user', content: prompt }],
      })

      const response = message.content[0]
      if (response.type !== 'text') {
        throw new Error('Unexpected response type')
      }

      // Parse JSON from Claude's response
      const jsonMatch = response.text.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error('Could not extract JSON from response')
      }

      const classification = JSON.parse(jsonMatch[0])

      return {
        category: classification.category || 'uncategorized',
        sentiment: classification.sentiment || 'neutral',
        summary: classification.summary || 'No summary available',
        opportunityDetected: classification.opportunityDetected || false,
        requiresReview: classification.requiresReview || false,
        confidence: classification.confidence || 50,
      }
    } catch (error) {
      console.error('❌ Classification error:', error)

      // Fallback to rule-based classification
      return this.fallbackClassification({ subject, body, senderEmail })
    }
  }

  /**
   * Generate an auto-reply using AI
   */
  static async generateReply(params: {
    userId: string
    category: EmailCategory
    sentiment: EmailSentiment
    originalSubject: string
    originalBody: string
    senderName?: string
  }): Promise<string> {
    const { category, sentiment, originalSubject, originalBody, senderName } = params

    try {
      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY || '',
      })

      const systemPrompt = `You are a professional email assistant. Generate a polite, helpful reply to this email.

Category: ${category}
Sentiment: ${sentiment}

Guidelines:
- Be professional and friendly
- Keep it concise (2-3 paragraphs max)
- Match the tone of the original email
- If it's a support query, acknowledge and offer help
- If it's a lead, show interest and ask qualifying questions
- If it's negative, empathize and offer solutions
- Sign off with "Best regards, [Your Company]"`

      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `Generate a reply to this email:

FROM: ${senderName || 'Unknown'}
SUBJECT: ${originalSubject}
BODY: ${originalBody}

Generate a professional reply that addresses their message.`,
          },
        ],
        max_tokens: 300,
        temperature: 0.7,
      })

      return completion.choices[0]?.message?.content || 'Thank you for your email. We will get back to you soon.'
    } catch (error) {
      console.error('❌ Reply generation error:', error)
      return this.fallbackReply(category, sentiment)
    }
  }

  /**
   * Process an incoming email: classify, generate reply, create actions
   */
  static async processIncomingEmail(params: {
    userId: string
    senderEmail: string
    senderName?: string
    subject: string
    body: string
    leadId?: string
  }): Promise<string | null> {
    try {
      const supabase = await createClient()

      // Classify the email
      const classification = await this.classifyEmail({
        userId: params.userId,
        senderEmail: params.senderEmail,
        senderName: params.senderName,
        subject: params.subject,
        body: params.body,
      })

      // Generate suggested reply if appropriate
      let suggestedReply: string | undefined
      const shouldGenerateReply = ['support', 'lead', 'client'].includes(classification.category)

      if (shouldGenerateReply) {
        suggestedReply = await this.generateReply({
          userId: params.userId,
          category: classification.category,
          sentiment: classification.sentiment,
          originalSubject: params.subject,
          originalBody: params.body,
          senderName: params.senderName,
        })
      }

      // Store in database
      const { data: message, error } = await supabase
        .from('inbox_messages')
        .insert({
          user_id: params.userId,
          lead_id: params.leadId || null,
          sender_email: params.senderEmail,
          sender_name: params.senderName || null,
          subject: params.subject,
          body: params.body,
          category: classification.category,
          sentiment: classification.sentiment,
          ai_summary: classification.summary,
          ai_suggested_reply: suggestedReply || null,
          requires_review: classification.requiresReview,
          status: 'open',
        })
        .select('id')
        .single()

      if (error || !message) {
        console.error('❌ Failed to store message:', error)
        return null
      }

      // Determine if we should auto-reply
      const canAutoReply = classification.category === 'support' &&
                          classification.sentiment !== 'negative' &&
                          !classification.requiresReview

      // Create AI action
      const actionDescription = `Classified email from ${params.senderEmail} as ${classification.category} (${classification.sentiment})`

      await ActionQueue.create({
        userId: params.userId,
        module: 'inbox',
        actionType: canAutoReply ? 'auto_reply' : 'classify',
        description: actionDescription,
        payload: {
          messageId: message.id,
          classification,
          suggestedReply,
          canAutoReply,
        },
        riskLevel: classification.requiresReview ? 'medium' : 'low',
      })

      // Emit events
      await EventBus.emit({
        userId: params.userId,
        eventType: EventTypes.MESSAGE_CLASSIFIED,
        sourceModule: 'inbox',
        targetModules: ['tasks', 'leads'],
        data: {
          messageId: message.id,
          category: classification.category,
          sentiment: classification.sentiment,
          opportunityDetected: classification.opportunityDetected,
        },
      })

      // If opportunity detected, create task
      if (classification.opportunityDetected) {
        await EventBus.emit({
          userId: params.userId,
          eventType: EventTypes.OPPORTUNITY_DETECTED,
          sourceModule: 'inbox',
          targetModules: ['tasks', 'finance'],
          data: {
            messageId: message.id,
            senderEmail: params.senderEmail,
            summary: classification.summary,
          },
        })
      }

      console.log(`✅ Email classified: ${classification.category} (${classification.sentiment})`)
      return message.id
    } catch (error) {
      console.error('❌ Email processing error:', error)
      return null
    }
  }

  /**
   * Fallback classification when AI is not available
   */
  private static fallbackClassification(params: {
    subject: string
    body: string
    senderEmail: string
  }): ClassificationResult {
    const { subject, body, senderEmail } = params
    const lowerSubject = subject.toLowerCase()
    const lowerBody = body.toLowerCase()

    // Spam detection
    if (
      lowerSubject.includes('unsubscribe') ||
      lowerSubject.includes('viagra') ||
      lowerSubject.includes('lottery')
    ) {
      return {
        category: 'spam',
        sentiment: 'neutral',
        summary: 'Likely spam message',
        opportunityDetected: false,
        requiresReview: false,
        confidence: 90,
      }
    }

    // Support detection
    if (
      lowerSubject.includes('help') ||
      lowerSubject.includes('support') ||
      lowerSubject.includes('question')
    ) {
      return {
        category: 'support',
        sentiment: 'neutral',
        summary: 'Support inquiry',
        opportunityDetected: false,
        requiresReview: false,
        confidence: 70,
      }
    }

    // Lead detection
    if (
      lowerBody.includes('interested') ||
      lowerBody.includes('pricing') ||
      lowerBody.includes('demo')
    ) {
      return {
        category: 'lead',
        sentiment: 'positive',
        summary: 'Potential sales opportunity',
        opportunityDetected: true,
        requiresReview: true,
        confidence: 60,
      }
    }

    // Default
    return {
      category: 'uncategorized',
      sentiment: 'neutral',
      summary: 'Email classification pending',
      opportunityDetected: false,
      requiresReview: true,
      confidence: 30,
    }
  }

  /**
   * Fallback reply when AI is not available
   */
  private static fallbackReply(category: EmailCategory, sentiment: EmailSentiment): string {
    if (category === 'support') {
      return `Thank you for reaching out to us. We've received your message and a member of our team will get back to you within 24 hours.\n\nBest regards,\nThe Team`
    }

    if (category === 'lead') {
      return `Thank you for your interest! We'd love to learn more about your needs. When would be a good time for a quick call to discuss how we can help?\n\nBest regards,\nThe Team`
    }

    return `Thank you for your email. We appreciate you reaching out and will respond soon.\n\nBest regards,\nThe Team`
  }
}
