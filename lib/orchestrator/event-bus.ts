/**
 * Event Bus - Central event system for cross-module communication
 * Manages events across all 6 AgencyOS modules
 */

import { createClient } from '@/lib/supabase/server'
import type { SystemEvent } from '@/types/agencyos'

export class EventBus {
  /**
   * Emit a system event that can trigger actions across modules
   */
  static async emit(params: {
    userId: string
    eventType: string
    sourceModule: string
    targetModules?: string[]
    data: Record<string, any>
  }): Promise<string | null> {
    try {
      const supabase = await createClient()

      const { data, error } = await supabase
        .from('system_events')
        .insert({
          user_id: params.userId,
          event_type: params.eventType,
          source_module: params.sourceModule,
          target_modules: params.targetModules || [],
          data: params.data,
          processed: false,
        })
        .select('id')
        .single()

      if (error) {
        console.error('❌ Event emission failed:', error)
        return null
      }

      console.log(`✅ Event emitted: ${params.eventType} from ${params.sourceModule}`)
      return data.id
    } catch (error) {
      console.error('❌ Event bus error:', error)
      return null
    }
  }

  /**
   * Get unprocessed events for a specific module
   */
  static async getUnprocessedEvents(params: {
    userId: string
    targetModule?: string
    limit?: number
  }): Promise<SystemEvent[]> {
    try {
      const supabase = await createClient()

      let query = supabase
        .from('system_events')
        .select('*')
        .eq('user_id', params.userId)
        .eq('processed', false)
        .order('created_at', { ascending: true })

      if (params.targetModule) {
        query = query.contains('target_modules', [params.targetModule])
      }

      if (params.limit) {
        query = query.limit(params.limit)
      }

      const { data, error } = await query

      if (error) {
        console.error('❌ Failed to fetch events:', error)
        return []
      }

      return (data as SystemEvent[]) || []
    } catch (error) {
      console.error('❌ Event fetch error:', error)
      return []
    }
  }

  /**
   * Mark an event as processed
   */
  static async markProcessed(eventId: string): Promise<boolean> {
    try {
      const supabase = await createClient()

      const { error } = await supabase
        .from('system_events')
        .update({ processed: true })
        .eq('id', eventId)

      if (error) {
        console.error('❌ Failed to mark event as processed:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('❌ Event update error:', error)
      return false
    }
  }

  /**
   * Subscribe to events in real-time (using Supabase Realtime)
   */
  static subscribe(params: {
    userId: string
    onEvent: (event: SystemEvent) => void
  }) {
    // This would use Supabase Realtime
    // For now, polling-based approach will work
    // TODO: Implement Supabase Realtime subscription
  }
}

/**
 * Common event types used across the system
 */
export const EventTypes = {
  // Lead events
  LEAD_CREATED: 'lead.created',
  LEAD_SCORED: 'lead.scored',
  LEAD_CONTACTED: 'lead.contacted',
  LEAD_REPLIED: 'lead.replied',
  LEAD_QUALIFIED: 'lead.qualified',

  // Inbox events
  MESSAGE_RECEIVED: 'inbox.received',
  MESSAGE_CLASSIFIED: 'inbox.classified',
  MESSAGE_REPLIED: 'inbox.replied',
  OPPORTUNITY_DETECTED: 'inbox.opportunity',

  // Content events
  CONTENT_GENERATED: 'content.generated',
  CONTENT_PUBLISHED: 'content.published',
  CONTENT_HIGH_ENGAGEMENT: 'content.high_engagement',

  // Finance events
  TRANSACTION_CREATED: 'finance.transaction',
  BUDGET_THRESHOLD: 'finance.budget_exceeded',
  ROI_CALCULATED: 'finance.roi_calculated',

  // Task events
  TASK_CREATED: 'task.created',
  TASK_COMPLETED: 'task.completed',
  TASK_OVERDUE: 'task.overdue',

  // Campaign events
  CAMPAIGN_LAUNCHED: 'campaign.launched',
  CAMPAIGN_UNDERPERFORMING: 'campaign.underperforming',
  CREATIVE_NEEDS_REFRESH: 'campaign.creative_refresh',

  // System events
  DAILY_SUMMARY_READY: 'system.daily_summary',
  ACTION_NEEDS_REVIEW: 'system.needs_review',
} as const
