'use client'

/**
 * Review Queue - Interface for approving/rejecting AI actions
 * Core component of the AgencyOS autonomous system
 */

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, X, AlertCircle, Clock, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import type { AIAction } from '@/types/agencyos'

const moduleColors: Record<string, string> = {
  leads: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  inbox: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  content: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
  finance: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  tasks: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  ads: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

const riskColors: Record<string, string> = {
  low: 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400',
  medium: 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400',
  high: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400',
}

export function ReviewQueue() {
  const [actions, setActions] = useState<AIAction[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)

  useEffect(() => {
    fetchPendingActions()
  }, [])

  const fetchPendingActions = async () => {
    try {
      const res = await fetch('/api/ai/actions?type=pending&limit=10')
      if (!res.ok) {
        // Not authenticated - show empty state
        setActions([])
        setLoading(false)
        return
      }
      const data = await res.json()
      setActions(data.actions || [])
    } catch (error) {
      console.error('Failed to fetch actions:', error)
      setActions([])
    } finally {
      setLoading(false)
    }
  }

  const handleDecision = async (actionId: string, decision: 'approve' | 'reject') => {
    setProcessing(actionId)
    try {
      const res = await fetch('/api/ai/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actionId, decision }),
      })

      const data = await res.json()

      if (data.success) {
        toast.success(decision === 'approve' ? 'Action approved' : 'Action rejected')
        // Remove from queue
        setActions(prev => prev.filter(a => a.id !== actionId))
      } else {
        toast.error('Failed to process decision')
      }
    } catch (error) {
      console.error('Decision error:', error)
      toast.error('Something went wrong')
    } finally {
      setProcessing(null)
    }
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded" />
            ))}
          </div>
        </div>
      </Card>
    )
  }

  if (actions.length === 0) {
    return (
      <Card className="p-8">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <Check className="h-12 w-12 text-green-500" />
          </div>
          <h3 className="text-lg font-semibold">All caught up!</h3>
          <p className="text-sm text-muted-foreground">
            No actions need your review right now.
          </p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            Needs Your Review
          </h3>
          <Badge variant="secondary" className="text-sm">
            {actions.length} pending
          </Badge>
        </div>

        <div className="space-y-3">
          {actions.map(action => (
            <div
              key={action.id}
              className="p-4 border rounded-lg bg-card hover:shadow-md transition-shadow"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={moduleColors[action.module] || 'bg-gray-100'}>
                        {action.module}
                      </Badge>
                      <Badge className={riskColors[action.risk_level]}>
                        {action.risk_level} risk
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(action.created_at).toLocaleTimeString()}
                      </span>
                    </div>

                    <p className="text-sm font-medium">{action.description}</p>

                    {action.payload && Object.keys(action.payload).length > 0 && (
                      <details className="text-xs text-muted-foreground">
                        <summary className="cursor-pointer hover:text-foreground">
                          View details
                        </summary>
                        <pre className="mt-2 p-2 bg-muted rounded overflow-x-auto">
                          {JSON.stringify(action.payload, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t">
                  <Button
                    size="sm"
                    onClick={() => handleDecision(action.id, 'approve')}
                    disabled={processing === action.id}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDecision(action.id, 'reject')}
                    disabled={processing === action.id}
                    className="border-red-200 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Reject
                  </Button>

                  {action.action_type.includes('outreach') && action.payload?.leadId && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="ml-auto"
                      onClick={() => window.open(`/dashboard/leads?id=${action.payload.leadId}`, '_blank')}
                    >
                      View Lead
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {actions.length > 5 && (
          <Button variant="outline" className="w-full" onClick={fetchPendingActions}>
            Load more
          </Button>
        )}
      </div>
    </Card>
  )
}
