/**
 * Action Queue - Manages AI actions and their execution
 * Tracks all AI decisions, executions, and approvals
 */

import { createClient } from '@/lib/supabase/server'
import type { AIAction, ActionStatus, OperationMode, RiskLevel } from '@/types/agencyos'
import { DecisionEngine } from './decision-engine'

export class ActionQueue {
  /**
   * Create a new AI action
   */
  static async create(params: {
    userId: string
    module: string
    actionType: string
    description: string
    payload?: Record<string, any>
    riskLevel?: RiskLevel
  }): Promise<string | null> {
    try {
      const supabase = await createClient()

      // Assess risk if not provided
      const assessment = params.riskLevel
        ? { riskLevel: params.riskLevel, mode: 'review' as OperationMode }
        : DecisionEngine.assessRisk({
            module: params.module,
            actionType: params.actionType,
            description: params.description,
            payload: params.payload,
          })

      // Determine initial status
      const initialStatus: ActionStatus = assessment.mode === 'auto' ? 'executed' : 'review'

      const { data, error } = await supabase
        .from('ai_actions')
        .insert({
          user_id: params.userId,
          module: params.module,
          action_type: params.actionType,
          description: params.description,
          payload: params.payload || {},
          mode: assessment.mode,
          risk_level: assessment.riskLevel,
          status: initialStatus,
          executed_at: assessment.mode === 'auto' ? new Date().toISOString() : null,
        })
        .select('id')
        .single()

      if (error) {
        console.error('❌ Failed to create action:', error)
        return null
      }

      console.log(`✅ Action created: ${params.actionType} [${assessment.mode}]`)
      return data.id
    } catch (error) {
      console.error('❌ Action creation error:', error)
      return null
    }
  }

  /**
   * Get actions that need review
   */
  static async getPendingReview(params: {
    userId: string
    module?: string
    limit?: number
  }): Promise<AIAction[]> {
    try {
      const supabase = await createClient()

      let query = supabase
        .from('ai_actions')
        .select('*')
        .eq('user_id', params.userId)
        .eq('status', 'review')
        .order('created_at', { ascending: false })

      if (params.module) {
        query = query.eq('module', params.module)
      }

      if (params.limit) {
        query = query.limit(params.limit)
      }

      const { data, error } = await query

      if (error) {
        console.error('❌ Failed to fetch pending actions:', error)
        return []
      }

      return (data as AIAction[]) || []
    } catch (error) {
      console.error('❌ Pending review fetch error:', error)
      return []
    }
  }

  /**
   * Approve an action
   */
  static async approve(params: {
    actionId: string
    userId: string
    reviewerId: string
  }): Promise<boolean> {
    try {
      const supabase = await createClient()

      const { error } = await supabase
        .from('ai_actions')
        .update({
          status: 'approved',
          reviewed_by: params.reviewerId,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', params.actionId)
        .eq('user_id', params.userId)

      if (error) {
        console.error('❌ Failed to approve action:', error)
        return false
      }

      console.log(`✅ Action approved: ${params.actionId}`)
      return true
    } catch (error) {
      console.error('❌ Approval error:', error)
      return false
    }
  }

  /**
   * Reject an action
   */
  static async reject(params: {
    actionId: string
    userId: string
    reviewerId: string
    reason?: string
  }): Promise<boolean> {
    try {
      const supabase = await createClient()

      const { error } = await supabase
        .from('ai_actions')
        .update({
          status: 'rejected',
          reviewed_by: params.reviewerId,
          reviewed_at: new Date().toISOString(),
          result: { rejection_reason: params.reason },
        })
        .eq('id', params.actionId)
        .eq('user_id', params.userId)

      if (error) {
        console.error('❌ Failed to reject action:', error)
        return false
      }

      console.log(`✅ Action rejected: ${params.actionId}`)
      return true
    } catch (error) {
      console.error('❌ Rejection error:', error)
      return false
    }
  }

  /**
   * Execute an approved action
   */
  static async execute(params: {
    actionId: string
    userId: string
    result?: Record<string, any>
  }): Promise<boolean> {
    try {
      const supabase = await createClient()

      const { error } = await supabase
        .from('ai_actions')
        .update({
          status: 'executed',
          executed_at: new Date().toISOString(),
          result: params.result || {},
        })
        .eq('id', params.actionId)
        .eq('user_id', params.userId)

      if (error) {
        console.error('❌ Failed to execute action:', error)
        return false
      }

      console.log(`✅ Action executed: ${params.actionId}`)
      return true
    } catch (error) {
      console.error('❌ Execution error:', error)
      return false
    }
  }

  /**
   * Get action statistics for dashboard
   */
  static async getStats(params: {
    userId: string
    period?: 'today' | 'week' | 'month'
  }): Promise<{
    total: number
    auto: number
    review: number
    approved: number
    rejected: number
    executed: number
  }> {
    try {
      const supabase = await createClient()

      // Calculate date range
      const now = new Date()
      let startDate = new Date()

      switch (params.period) {
        case 'today':
          startDate.setHours(0, 0, 0, 0)
          break
        case 'week':
          startDate.setDate(now.getDate() - 7)
          break
        case 'month':
          startDate.setMonth(now.getMonth() - 1)
          break
        default:
          startDate.setHours(0, 0, 0, 0)
      }

      const { data, error } = await supabase
        .from('ai_actions')
        .select('mode, status')
        .eq('user_id', params.userId)
        .gte('created_at', startDate.toISOString())

      if (error || !data) {
        return { total: 0, auto: 0, review: 0, approved: 0, rejected: 0, executed: 0 }
      }

      return {
        total: data.length,
        auto: data.filter(a => a.mode === 'auto').length,
        review: data.filter(a => a.status === 'review').length,
        approved: data.filter(a => a.status === 'approved').length,
        rejected: data.filter(a => a.status === 'rejected').length,
        executed: data.filter(a => a.status === 'executed').length,
      }
    } catch (error) {
      console.error('❌ Stats fetch error:', error)
      return { total: 0, auto: 0, review: 0, approved: 0, rejected: 0, executed: 0 }
    }
  }

  /**
   * Get recent actions for activity feed
   */
  static async getRecent(params: {
    userId: string
    limit?: number
  }): Promise<AIAction[]> {
    try {
      const supabase = await createClient()

      const { data, error } = await supabase
        .from('ai_actions')
        .select('*')
        .eq('user_id', params.userId)
        .order('created_at', { ascending: false })
        .limit(params.limit || 20)

      if (error) {
        console.error('❌ Failed to fetch recent actions:', error)
        return []
      }

      return (data as AIAction[]) || []
    } catch (error) {
      console.error('❌ Recent actions fetch error:', error)
      return []
    }
  }
}
