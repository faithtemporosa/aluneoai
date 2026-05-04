'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Settings2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const categories = [
  { name: 'All', count: null },
  { name: 'Support', count: null },
  { name: 'DMs', count: 1 },
  { name: 'Lessons', count: null },
  { name: 'Community', count: null },
  { name: 'Replies', count: 1 },
  { name: 'YouTube', count: 2 },
  { name: 'Email', count: 5 },
];

const mockMessages = [
  {
    id: 1,
    from: 'drew@demo.example',
    subject: 'Quick question about your building setup',
    preview: 'Hi luukalleman, That 3D website you built in 30 minute...',
    time: '14:58',
    unread: true,
    category: 'Email',
  },
  {
    id: 2,
    from: 'Avery Stone',
    subject: 'Vibe Coding Is Killing My Brain',
    preview: 'Sharo',
    time: '14:37',
    unread: false,
    category: 'DMs',
  },
  {
    id: 3,
    from: 'Avery Stone',
    subject: 'Stop Vibe Coding (Do This Instead)',
    preview: "I've been programming for 50 years and the vibe code...",
    time: '11:31',
    unread: true,
    category: 'YouTube',
  },
];

export default function InboxPage() {
  const [selectedMessage, setSelectedMessage] = useState(mockMessages[0]);
  const [activeTab, setActiveTab] = useState('open');
  const [activeCategory, setActiveCategory] = useState('All');

  return (
    <div className="flex h-[calc(100vh-6rem)] gap-0">
      {/* Left Panel - Message List */}
      <div className="w-[400px] border-r border-slate-200 dark:border-slate-800 flex flex-col bg-white dark:bg-slate-950">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">Inbox</h1>
              <p className="text-sm text-slate-500">
                9 open · 5 ready to approve
              </p>
            </div>
            <Settings2 className="h-5 w-5 text-slate-400" />
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search sender, subject, body..."
              className="pl-10"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 py-3 border-b border-slate-200 dark:border-slate-800">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-transparent">
              <TabsTrigger value="open" className="relative">
                Open
                <Badge variant="secondary" className="ml-2">
                  9
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="ready" className="relative">
                Ready
                <Badge variant="secondary" className="ml-2">
                  5
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="sent">Sent</TabsTrigger>
              <TabsTrigger value="dismissed">Dismissed</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Categories */}
        <div className="px-6 py-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.name}
                onClick={() => setActiveCategory(cat.name)}
                className={cn(
                  'px-3 py-1 rounded-full text-sm transition-colors',
                  activeCategory === cat.name
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                )}
              >
                {cat.name}
                {cat.count && (
                  <span className="ml-1.5">{cat.count}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto">
          {mockMessages.map((message) => (
            <button
              key={message.id}
              onClick={() => setSelectedMessage(message)}
              className={cn(
                'w-full p-4 border-b border-slate-200 dark:border-slate-800 text-left hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors',
                selectedMessage?.id === message.id &&
                  'bg-blue-50 dark:bg-blue-950/20 border-l-4 border-l-blue-600'
              )}
            >
              <div className="flex items-start justify-between mb-1">
                <span className="font-medium text-sm">
                  {message.from}
                </span>
                <span className="text-xs text-slate-500">
                  {message.time}
                </span>
              </div>
              <div className="text-sm font-medium mb-1">
                {message.subject}
              </div>
              <div className="text-sm text-slate-500 truncate">
                {message.preview}
              </div>
              {message.unread && (
                <div className="mt-2">
                  <div className="h-2 w-2 bg-blue-600 rounded-full" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Right Panel - Message Detail */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-950">
        {selectedMessage ? (
          <>
            {/* Message Header */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-medium">
                  D
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold">Drew Kim</h2>
                  <p className="text-sm text-slate-500">
                    {selectedMessage.from} · Wed 29 Apr, 14:58
                  </p>
                </div>
              </div>
              <h3 className="text-xl font-semibold mt-4">
                {selectedMessage.subject}
              </h3>
            </div>

            {/* Message Body */}
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="prose dark:prose-invert max-w-none">
                <p>Hi luukalleman,</p>
                <p>
                  That 3D website you built in 30 minutes using Claude Code was
                  incredible. Since you've been exploring new AI products, I
                  thought you'd appreciate what the brand I'm representing is
                  doing.
                </p>
                <p>
                  I'm with iFLYTalent, working with LiberNovo. They make the
                  LiberNovo Omni Pro, an ergonomic workspace designed for
                  creators who spend hours at their desk building. We think it
                  would be a natural fit for your workspace.
                </p>
                <p>I've listed a few details about a potential feature below.</p>
                <ul>
                  <li>Timeframe: April</li>
                </ul>
                <p className="mt-8">
                  If you're open to this, please let me know the following:
                </p>
                <ul>
                  <li>Whether April works for your schedule</li>
                  <li>
                    Your rates for both a dedicated and an integrated video
                  </li>
                  <li>Your shipping address for the sample delivery</li>
                </ul>
              </div>
            </div>

            {/* Actions */}
            <div className="p-6 border-t border-slate-200 dark:border-slate-800">
              <Button variant="outline" size="sm">
                Dismiss
              </Button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-500">
            Select a message to view
          </div>
        )}
      </div>
    </div>
  );
}
