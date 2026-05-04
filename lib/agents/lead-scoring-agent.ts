/**
 * Lead Scoring Agent - Autonomous lead qualification and scoring
 * Scores leads 0-100 based on multiple factors and routes to appropriate sequences
 */

import { createClient } from '@/lib/supabase/server'
import { ActionQueue } from '@/lib/orchestrator/action-queue'
import { EventBus, EventTypes } from '@/lib/orchestrator/event-bus'
import type { Lead } from '@/types'
import type { LeadStatus } from '@/types/agencyos'

export interface LeadScore {
  totalScore: number
  factors: {
    companySize?: number
    industry?: number
    websiteQuality?: number
    emailQuality?: number
    relevance?: number
  }
  status: 'hot' | 'warm' | 'cold'
  reasoning: string
}

export class LeadScoringAgent {
  /**
   * Score a lead based on available data
   */
  static async scoreLead(params: {
    userId: string
    leadId: string
    leadData: {
      name?: string
      company?: string
      email?: string
      website?: string
      location?: string
    }
  }): Promise<LeadScore> {
    const { leadData } = params
    const factors: LeadScore['factors'] = {}
    let totalScore = 0

    // Score email quality (0-20 points)
    if (leadData.email) {
      const emailQuality = this.scoreEmail(leadData.email)
      factors.emailQuality = emailQuality
      totalScore += emailQuality
    }

    // Score company presence (0-20 points)
    if (leadData.company) {
      const companyScore = this.scoreCompany(leadData.company)
      factors.companySize = companyScore
      totalScore += companyScore
    }

    // Score website quality (0-30 points)
    if (leadData.website) {
      const websiteScore = this.scoreWebsite(leadData.website)
      factors.websiteQuality = websiteScore
      totalScore += websiteScore
    }

    // Score location (0-15 points)
    if (leadData.location) {
      const locationScore = this.scoreLocation(leadData.location)
      totalScore += locationScore
    }

    // Score completeness (0-15 points)
    const completeness = this.scoreCompleteness(leadData)
    factors.relevance = completeness
    totalScore += completeness

    // Determine status
    let status: 'hot' | 'warm' | 'cold'
    let reasoning: string

    if (totalScore >= 70) {
      status = 'hot'
      reasoning = 'High-quality lead with complete profile and strong signals'
    } else if (totalScore >= 40) {
      status = 'warm'
      reasoning = 'Moderate potential, requires follow-up to qualify further'
    } else {
      status = 'cold'
      reasoning = 'Limited information available, low initial engagement potential'
    }

    return {
      totalScore,
      factors,
      status,
      reasoning,
    }
  }

  /**
   * Process a new lead: score, update, and trigger events
   */
  static async processNewLead(params: {
    userId: string
    leadId: string
  }): Promise<boolean> {
    try {
      const supabase = await createClient()

      // Get lead data
      const { data: lead, error } = await supabase
        .from('leads')
        .select('*')
        .eq('id', params.leadId)
        .eq('user_id', params.userId)
        .single()

      if (error || !lead) {
        console.error('❌ Lead not found:', error)
        return false
      }

      // Score the lead
      const score = await this.scoreLead({
        userId: params.userId,
        leadId: params.leadId,
        leadData: {
          name: lead.name,
          company: lead.company,
          email: lead.email,
          website: lead.website,
          location: lead.location,
        },
      })

      // Update lead with AI score and status
      const leadStatus: LeadStatus = score.status === 'hot' ? 'qualified' : 'new'

      const { error: updateError } = await supabase
        .from('leads')
        .update({
          ai_score: score.totalScore,
          lead_status: leadStatus,
          enrichment_data: {
            scoring_factors: score.factors,
            scoring_reasoning: score.reasoning,
            scored_at: new Date().toISOString(),
          },
        })
        .eq('id', params.leadId)

      if (updateError) {
        console.error('❌ Failed to update lead score:', updateError)
        return false
      }

      // Log AI action
      await ActionQueue.create({
        userId: params.userId,
        module: 'leads',
        actionType: 'lead_scored',
        description: `Scored lead "${lead.name || lead.email}" at ${score.totalScore}/100 (${score.status})`,
        payload: {
          leadId: params.leadId,
          score: score.totalScore,
          status: score.status,
          factors: score.factors,
        },
        riskLevel: 'low',
      })

      // Emit event for other modules
      await EventBus.emit({
        userId: params.userId,
        eventType: EventTypes.LEAD_SCORED,
        sourceModule: 'leads',
        targetModules: ['tasks', 'content'],
        data: {
          leadId: params.leadId,
          score: score.totalScore,
          status: score.status,
          shouldContact: score.totalScore >= 60,
        },
      })

      console.log(`✅ Lead scored: ${score.totalScore}/100 (${score.status})`)
      return true
    } catch (error) {
      console.error('❌ Lead processing error:', error)
      return false
    }
  }

  /**
   * Batch score multiple leads
   */
  static async batchScore(params: {
    userId: string
    leadIds: string[]
  }): Promise<number> {
    let successCount = 0

    for (const leadId of params.leadIds) {
      const success = await this.processNewLead({
        userId: params.userId,
        leadId,
      })

      if (success) successCount++
    }

    return successCount
  }

  // --- Scoring Logic ---

  private static scoreEmail(email: string): number {
    if (!email) return 0

    let score = 10 // Base score for having an email

    // Prefer business emails over free providers
    const freeProviders = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com']
    const domain = email.split('@')[1]?.toLowerCase()

    if (domain && !freeProviders.includes(domain)) {
      score += 10 // Business email
    }

    return score
  }

  private static scoreCompany(company: string): number {
    if (!company || company.length < 2) return 0

    let score = 10 // Base score for having a company

    // Bonus for recognized company names (simple heuristic)
    if (company.length > 3) {
      score += 5
    }

    // Bonus for certain keywords (startup, agency, etc.)
    const highValueKeywords = ['agency', 'inc', 'llc', 'corp', 'consulting', 'solutions']
    if (highValueKeywords.some(keyword => company.toLowerCase().includes(keyword))) {
      score += 5
    }

    return Math.min(score, 20)
  }

  private static scoreWebsite(website: string): number {
    if (!website) return 0

    let score = 15 // Base score for having a website

    // Prefer HTTPS
    if (website.startsWith('https://')) {
      score += 5
    }

    // Prefer .com domains
    if (website.includes('.com')) {
      score += 5
    }

    // Bonus for custom domain (not free hosting)
    const freeHosts = ['wordpress.com', 'wix.com', 'squarespace.com', 'weebly.com']
    if (!freeHosts.some(host => website.includes(host))) {
      score += 5
    }

    return Math.min(score, 30)
  }

  private static scoreLocation(location: string): number {
    if (!location) return 0

    let score = 5 // Base score for having a location

    // Prefer certain regions (customize based on your target market)
    const highValueRegions = ['usa', 'united states', 'uk', 'canada', 'australia', 'singapore']
    if (highValueRegions.some(region => location.toLowerCase().includes(region))) {
      score += 10
    }

    return Math.min(score, 15)
  }

  private static scoreCompleteness(data: {
    name?: string
    company?: string
    email?: string
    website?: string
    location?: string
  }): number {
    let completeness = 0

    if (data.name) completeness += 3
    if (data.company) completeness += 3
    if (data.email) completeness += 3
    if (data.website) completeness += 3
    if (data.location) completeness += 3

    return completeness
  }
}
