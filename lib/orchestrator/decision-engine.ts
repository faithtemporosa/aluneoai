/**
 * Decision Engine - Determines risk level and execution mode for AI actions
 * Routes actions to Auto/Review/Blocked modes based on risk assessment
 */

import type { AIAction, OperationMode, RiskLevel } from '@/types/agencyos'

export interface RiskAssessmentResult {
  riskLevel: RiskLevel
  mode: OperationMode
  reasoning: string
  requiresReview: boolean
}

export class DecisionEngine {
  /**
   * Assess risk level for an AI action and determine execution mode
   */
  static assessRisk(params: {
    module: string
    actionType: string
    description: string
    payload?: Record<string, any>
    userConfig?: {
      maxAutoSpend?: number
      maxAutoOutreach?: number
      autoModeEnabled?: boolean
    }
  }): RiskAssessmentResult {
    const { module, actionType, payload, userConfig } = params

    // Default to auto mode
    let riskLevel: RiskLevel = 'low'
    let mode: OperationMode = 'auto'
    let reasoning = 'Standard low-risk automated action'

    // Financial risk assessment
    if (module === 'finance' || module === 'ads') {
      const amount = payload?.amount || payload?.budget || 0
      const maxAutoSpend = userConfig?.maxAutoSpend || 500

      if (amount > maxAutoSpend) {
        riskLevel = 'high'
        mode = 'review'
        reasoning = `Financial amount ($${amount}) exceeds auto-approval limit ($${maxAutoSpend})`
      } else if (amount > maxAutoSpend * 0.5) {
        riskLevel = 'medium'
        mode = 'review'
        reasoning = `Significant financial transaction ($${amount}) requires review`
      }
    }

    // Outreach risk assessment
    if (module === 'leads' && actionType.includes('outreach')) {
      const isFirstContact = payload?.isFirstContact || payload?.status === 'cold'

      if (isFirstContact) {
        riskLevel = 'medium'
        mode = 'review'
        reasoning = 'First contact with cold lead requires review'
      }
    }

    // Inbox risk assessment
    if (module === 'inbox') {
      const sentiment = payload?.sentiment
      const category = payload?.category

      if (sentiment === 'negative' || sentiment === 'urgent') {
        riskLevel = 'high'
        mode = 'review'
        reasoning = 'Negative/urgent message requires human attention'
      }

      if (category === 'client' && actionType === 'auto_reply') {
        riskLevel = 'medium'
        mode = 'review'
        reasoning = 'Client communication requires review before sending'
      }
    }

    // Content risk assessment
    if (module === 'content' && actionType === 'publish') {
      // Content publishing can be auto for approved platforms
      riskLevel = 'low'
      mode = 'auto'
      reasoning = 'Content publishing is low-risk with brand voice validation'
    }

    // Task generation is always auto
    if (module === 'tasks') {
      riskLevel = 'low'
      mode = 'auto'
      reasoning = 'Task generation is informational only'
    }

    // Override mode if auto mode is disabled
    if (userConfig?.autoModeEnabled === false && mode === 'auto') {
      mode = 'review'
      reasoning = 'Auto mode disabled by user settings'
    }

    // Blocked mode for critical actions
    if (this.isBlockedAction(actionType, payload)) {
      mode = 'blocked'
      riskLevel = 'high'
      reasoning = 'Critical action requires manual override'
    }

    return {
      riskLevel,
      mode,
      reasoning,
      requiresReview: mode !== 'auto',
    }
  }

  /**
   * Check if action should be blocked (requires manual override)
   */
  private static isBlockedAction(actionType: string, payload?: Record<string, any>): boolean {
    const blockedKeywords = ['legal', 'lawsuit', 'terminate', 'fire', 'crisis']
    const description = (payload?.description || '').toLowerCase()

    // Check for blocked keywords
    if (blockedKeywords.some(keyword => description.includes(keyword))) {
      return true
    }

    // Check for extremely high financial amounts
    const amount = payload?.amount || payload?.budget || 0
    if (amount > 5000) {
      return true
    }

    return false
  }

  /**
   * Validate if an action can be auto-executed
   */
  static canAutoExecute(params: {
    mode: OperationMode
    riskLevel: RiskLevel
    userSettings?: {
      autoModeEnabled?: boolean
      restrictedModules?: string[]
    }
  }): boolean {
    const { mode, riskLevel, userSettings } = params

    // Blocked mode never auto-executes
    if (mode === 'blocked') {
      return false
    }

    // Review mode never auto-executes
    if (mode === 'review') {
      return false
    }

    // Check user settings
    if (userSettings?.autoModeEnabled === false) {
      return false
    }

    // High risk never auto-executes
    if (riskLevel === 'high') {
      return false
    }

    // Auto mode with low/medium risk can execute
    return mode === 'auto'
  }

  /**
   * Generate a human-readable summary of the risk assessment
   */
  static explainRisk(assessment: RiskAssessmentResult): string {
    const modeExplanation = {
      auto: '🟢 Will execute automatically',
      review: '🟡 Requires your approval',
      blocked: '🔴 Requires manual override',
    }

    return `${modeExplanation[assessment.mode]}\n\nRisk Level: ${assessment.riskLevel.toUpperCase()}\n\n${assessment.reasoning}`
  }
}
