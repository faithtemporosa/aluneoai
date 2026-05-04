'use client'

/**
 * Modern Dashboard - Spacious and Visual
 */

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  TrendingUp,
  Users,
  MessageSquare,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  DollarSign,
  Mail,
  Zap,
} from 'lucide-react'
import Link from 'next/link'

export function StaticDashboard() {
  return (
    <div className="max-w-[1600px] mx-auto space-y-12">
      {/* Welcome Section */}
      <div className="space-y-4">
        <h1 className="text-6xl font-bold text-slate-900">
          Good morning 👋
        </h1>
        <p className="text-2xl text-slate-600">
          Here's what's happening with your campaigns today
        </p>
      </div>

      {/* Key Metrics - Large Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Total Leads */}
        <Card className="group relative overflow-hidden bg-gradient-to-br from-teal-500 to-teal-600 border-0 p-8 hover:shadow-2xl transition-all duration-300">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                <Users className="h-8 w-8 text-white" />
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full backdrop-blur-sm">
                <ArrowUpRight className="h-5 w-5 text-white" />
                <span className="text-white font-semibold text-lg">+24%</span>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-white/80 text-xl font-medium">Total Leads</p>
              <p className="text-6xl font-bold text-white">1,247</p>
              <p className="text-white/70 text-base">+180 this month</p>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </Card>

        {/* Active Campaigns */}
        <Card className="group relative overflow-hidden bg-gradient-to-br from-lime-500 to-lime-600 border-0 p-8 hover:shadow-2xl transition-all duration-300">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                <Activity className="h-8 w-8 text-white" />
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full backdrop-blur-sm">
                <ArrowUpRight className="h-5 w-5 text-white" />
                <span className="text-white font-semibold text-lg">+12%</span>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-white/80 text-xl font-medium">Active Campaigns</p>
              <p className="text-6xl font-bold text-white">24</p>
              <p className="text-white/70 text-base">Across 6 channels</p>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </Card>

        {/* Messages Sent */}
        <Card className="group relative overflow-hidden bg-gradient-to-br from-slate-700 to-slate-900 border-0 p-8 hover:shadow-2xl transition-all duration-300">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
                <Mail className="h-8 w-8 text-white" />
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full backdrop-blur-sm">
                <ArrowUpRight className="h-5 w-5 text-white" />
                <span className="text-white font-semibold text-lg">+31%</span>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-white/80 text-xl font-medium">Messages Sent</p>
              <p className="text-6xl font-bold text-white">3,842</p>
              <p className="text-white/70 text-base">This month</p>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </Card>

        {/* Response Rate */}
        <Card className="group relative overflow-hidden bg-gradient-to-br from-amber-500 to-amber-600 border-0 p-8 hover:shadow-2xl transition-all duration-300">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                <MessageSquare className="h-8 w-8 text-white" />
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full backdrop-blur-sm">
                <ArrowUpRight className="h-5 w-5 text-white" />
                <span className="text-white font-semibold text-lg">+8%</span>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-white/80 text-xl font-medium">Response Rate</p>
              <p className="text-6xl font-bold text-white">42%</p>
              <p className="text-white/70 text-base">Above industry avg</p>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </Card>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <Card className="lg:col-span-2 p-12 bg-white border-slate-200">
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold text-slate-900">Recent Activity</h2>
              <Button variant="outline" size="lg" className="text-lg">
                View All
              </Button>
            </div>

            <div className="space-y-6">
              {/* Activity Item 1 */}
              <div className="flex items-start gap-6 p-6 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors">
                <div className="p-4 bg-teal-100 rounded-xl">
                  <Users className="h-7 w-7 text-teal-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    12 new leads added
                  </h3>
                  <p className="text-lg text-slate-600">
                    From LinkedIn campaign "Tech Founders Q1"
                  </p>
                  <p className="text-base text-slate-500 mt-2">2 hours ago</p>
                </div>
                <Link href="/leads">
                  <Button variant="ghost" size="lg">
                    <ArrowUpRight className="h-6 w-6" />
                  </Button>
                </Link>
              </div>

              {/* Activity Item 2 */}
              <div className="flex items-start gap-6 p-6 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors">
                <div className="p-4 bg-lime-100 rounded-xl">
                  <MessageSquare className="h-7 w-7 text-lime-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    5 new replies received
                  </h3>
                  <p className="text-lg text-slate-600">
                    Check your inbox for interested prospects
                  </p>
                  <p className="text-base text-slate-500 mt-2">4 hours ago</p>
                </div>
                <Link href="/inbox">
                  <Button variant="ghost" size="lg">
                    <ArrowUpRight className="h-6 w-6" />
                  </Button>
                </Link>
              </div>

              {/* Activity Item 3 */}
              <div className="flex items-start gap-6 p-6 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors">
                <div className="p-4 bg-amber-100 rounded-xl">
                  <FileText className="h-7 w-7 text-amber-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    3 content pieces generated
                  </h3>
                  <p className="text-lg text-slate-600">
                    AI created personalized messages for new leads
                  </p>
                  <p className="text-base text-slate-500 mt-2">Yesterday</p>
                </div>
                <Link href="/content">
                  <Button variant="ghost" size="lg">
                    <ArrowUpRight className="h-6 w-6" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card className="p-12 bg-slate-900 border-slate-800">
          <div className="space-y-8">
            <h2 className="text-3xl font-bold text-white">Quick Actions</h2>

            <div className="space-y-4">
              <Link href="/leads">
                <Button className="w-full h-16 bg-teal-600 hover:bg-teal-700 text-white text-lg justify-start px-6">
                  <Users className="h-6 w-6 mr-3" />
                  Add New Leads
                </Button>
              </Link>

              <Link href="/content">
                <Button className="w-full h-16 bg-lime-500 hover:bg-lime-600 text-slate-900 text-lg justify-start px-6">
                  <Zap className="h-6 w-6 mr-3" />
                  Generate Content
                </Button>
              </Link>

              <Link href="/inbox">
                <Button className="w-full h-16 bg-white hover:bg-slate-100 text-slate-900 text-lg justify-start px-6">
                  <MessageSquare className="h-6 w-6 mr-3" />
                  Check Inbox
                </Button>
              </Link>

              <Link href="/settings">
                <Button variant="outline" className="w-full h-16 border-slate-700 text-white hover:bg-slate-800 text-lg justify-start px-6">
                  <Activity className="h-6 w-6 mr-3" />
                  Settings
                </Button>
              </Link>
            </div>

            <div className="pt-8 border-t border-slate-800">
              <div className="p-6 bg-lime-500/10 rounded-2xl border border-lime-500/20">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-lime-500/20 rounded-lg">
                    <Zap className="h-6 w-6 text-lime-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      AI Tip
                    </h3>
                    <p className="text-base text-slate-300 leading-relaxed">
                      Your response rate is 15% higher when you send messages in the morning. Schedule your next campaign for 9-11 AM.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Performance Overview */}
      <Card className="p-12 bg-white border-slate-200">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold text-slate-900">Performance Overview</h2>
            <div className="flex gap-3">
              <Button variant="outline" size="lg" className="text-lg">7 Days</Button>
              <Button variant="outline" size="lg" className="text-lg">30 Days</Button>
              <Button size="lg" className="bg-teal-600 hover:bg-teal-700 text-lg">90 Days</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-4 w-4 rounded-full bg-teal-500" />
                <span className="text-xl font-medium text-slate-600">Lead Generation</span>
              </div>
              <div className="flex items-end gap-2">
                <p className="text-5xl font-bold text-slate-900">92%</p>
                <div className="flex items-center gap-1 mb-2">
                  <ArrowUpRight className="h-5 w-5 text-teal-600" />
                  <span className="text-lg font-semibold text-teal-600">+12%</span>
                </div>
              </div>
              <div className="h-4 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-teal-500 w-[92%] transition-all duration-500" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-4 w-4 rounded-full bg-lime-500" />
                <span className="text-xl font-medium text-slate-600">Message Quality</span>
              </div>
              <div className="flex items-end gap-2">
                <p className="text-5xl font-bold text-slate-900">88%</p>
                <div className="flex items-center gap-1 mb-2">
                  <ArrowUpRight className="h-5 w-5 text-lime-600" />
                  <span className="text-lg font-semibold text-lime-600">+8%</span>
                </div>
              </div>
              <div className="h-4 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-lime-500 w-[88%] transition-all duration-500" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-4 w-4 rounded-full bg-amber-500" />
                <span className="text-xl font-medium text-slate-600">Conversion Rate</span>
              </div>
              <div className="flex items-end gap-2">
                <p className="text-5xl font-bold text-slate-900">76%</p>
                <div className="flex items-center gap-1 mb-2">
                  <ArrowDownRight className="h-5 w-5 text-slate-400" />
                  <span className="text-lg font-semibold text-slate-400">-3%</span>
                </div>
              </div>
              <div className="h-4 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 w-[76%] transition-all duration-500" />
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
