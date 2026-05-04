'use client'

/**
 * Enhanced AgencyOS Dashboard Home
 * Shows AI health, actions, and review queue
 */

import { AgencyHealthScore } from '@/components/dashboard/agency-health-score'
import { AIActionsSummary } from '@/components/dashboard/ai-actions-summary'
import { ReviewQueue } from '@/components/dashboard/review-queue'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Sparkles,
  TrendingUp,
  Users,
  MessageSquare,
  FileText,
  DollarSign,
  CheckSquare,
  Target,
} from 'lucide-react'

const moduleStats = [
  {
    name: 'Leads',
    icon: Users,
    count: 47,
    change: '+12',
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
  },
  {
    name: 'Inbox',
    icon: MessageSquare,
    count: 23,
    change: '+5',
    color: 'text-purple-600 dark:text-purple-400',
    bgColor: 'bg-purple-100 dark:bg-purple-900/30',
  },
  {
    name: 'Content',
    icon: FileText,
    count: 15,
    change: '+3',
    color: 'text-pink-600 dark:text-pink-400',
    bgColor: 'bg-pink-100 dark:bg-pink-900/30',
  },
  {
    name: 'Tasks',
    icon: CheckSquare,
    count: 8,
    change: '-2',
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-100 dark:bg-amber-900/30',
  },
]

export function DashboardHome() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Your autonomous AI agency is running smoothly
          </p>
        </div>
        <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
          <Sparkles className="h-4 w-4 mr-2" />
          AI Insights
        </Button>
      </div>

      {/* Agency Health Score */}
      <AgencyHealthScore />

      {/* Module Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {moduleStats.map((module) => {
          const Icon = module.icon
          return (
            <Card key={module.name} className="p-4 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">{module.name}</p>
                  <p className="text-2xl font-bold">{module.count}</p>
                  <Badge
                    variant="secondary"
                    className={`text-xs ${module.change.startsWith('+') ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'}`}
                  >
                    {module.change} today
                  </Badge>
                </div>
                <div className={`p-3 rounded-full ${module.bgColor}`}>
                  <Icon className={`h-6 w-6 ${module.color}`} />
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Actions Summary */}
        <div className="lg:col-span-1">
          <AIActionsSummary />
        </div>

        {/* Review Queue */}
        <div className="lg:col-span-2">
          <ReviewQueue />
        </div>
      </div>

      {/* AI Suggestions */}
      <Card className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20 border-indigo-200 dark:border-indigo-800">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-full">
            <Target className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-2">AI Suggestions</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                <span>
                  <strong className="text-foreground">Scale Meta campaign #3</strong> - Currently achieving 420% ROI, consider increasing budget by $200/day
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                <span>
                  <strong className="text-foreground">Follow up with 7 warm leads</strong> - Haven't received responses in 3-5 days, ready for next touchpoint
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                <span>
                  <strong className="text-foreground">Create LinkedIn post from blog</strong> - Your recent blog post "AI in Marketing" is performing well, repurpose for LinkedIn
                </span>
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}
