'use client'

/**
 * AI Actions Summary - Shows today's AI activity
 */

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react'

interface ActionStats {
  total: number
  auto: number
  review: number
  approved: number
  rejected: number
  executed: number
}

export function AIActionsSummary() {
  const [stats, setStats] = useState<ActionStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/ai/actions?type=stats&period=today')
      if (!res.ok) {
        // Not authenticated or error - use empty stats
        setStats({ total: 0, auto: 0, review: 0, approved: 0, rejected: 0, executed: 0 })
        setLoading(false)
        return
      }
      const data = await res.json()
      setStats(data.stats || { total: 0, auto: 0, review: 0, approved: 0, rejected: 0, executed: 0 })
    } catch (error) {
      console.error('Failed to fetch stats:', error)
      setStats({ total: 0, auto: 0, review: 0, approved: 0, rejected: 0, executed: 0 })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">AI Actions Today</h3>
          <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
            {stats?.total || 0}
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              <span className="font-medium text-green-900 dark:text-green-100">
                Auto-executed
              </span>
            </div>
            <span className="text-lg font-bold text-green-600 dark:text-green-400">
              {stats?.auto || 0}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <span className="font-medium text-amber-900 dark:text-amber-100">
                Pending review
              </span>
            </div>
            <span className="text-lg font-bold text-amber-600 dark:text-amber-400">
              {stats?.review || 0}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span className="font-medium text-blue-900 dark:text-blue-100">
                Approved & executed
              </span>
            </div>
            <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
              {stats?.approved || 0}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t">
          <div className="text-sm text-muted-foreground">
            Automation rate:{' '}
            <span className="font-semibold text-foreground">
              {stats?.total ? Math.round((stats.auto / stats.total) * 100) : 0}%
            </span>
          </div>
        </div>
      </div>
    </Card>
  )
}
