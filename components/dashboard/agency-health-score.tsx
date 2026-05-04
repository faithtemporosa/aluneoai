'use client'

/**
 * Agency Health Score - Shows overall system performance
 */

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'

interface HealthScore {
  score: number
  status: 'excellent' | 'good' | 'fair' | 'poor'
  factors: {
    automation: number
    leadQuality: number
    responseTime: number
    contentConsistency: number
  }
}

export function AgencyHealthScore() {
  const [health, setHealth] = useState<HealthScore>({
    score: 87,
    status: 'excellent',
    factors: {
      automation: 92,
      leadQuality: 85,
      responseTime: 88,
      contentConsistency: 84,
    },
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent':
        return 'text-green-600 dark:text-green-400'
      case 'good':
        return 'text-blue-600 dark:text-blue-400'
      case 'fair':
        return 'text-amber-600 dark:text-amber-400'
      default:
        return 'text-red-600 dark:text-red-400'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400'
    if (score >= 60) return 'text-amber-600 dark:text-amber-400'
    return 'text-red-600 dark:text-red-400'
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200 dark:border-blue-800">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm font-medium text-muted-foreground">
              All systems operational
            </span>
          </div>
          <h2 className="text-3xl font-bold">Agency Health Score</h2>
        </div>
        <div className="text-right">
          <div className={`text-5xl font-bold ${getScoreColor(health.score)}`}>
            {health.score}
          </div>
          <div className={`text-sm font-medium ${getStatusColor(health.status)}`}>
            {health.status.toUpperCase()}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Automation Rate</span>
            <span className="font-semibold">{health.factors.automation}%</span>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 transition-all duration-500"
              style={{ width: `${health.factors.automation}%` }}
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Lead Quality</span>
            <span className="font-semibold">{health.factors.leadQuality}%</span>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-500"
              style={{ width: `${health.factors.leadQuality}%` }}
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Response Time</span>
            <span className="font-semibold">{health.factors.responseTime}%</span>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-500 transition-all duration-500"
              style={{ width: `${health.factors.responseTime}%` }}
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Content Consistency</span>
            <span className="font-semibold">{health.factors.contentConsistency}%</span>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-pink-500 transition-all duration-500"
              style={{ width: `${health.factors.contentConsistency}%` }}
            />
          </div>
        </div>
      </div>
    </Card>
  )
}
