// AgencyOS AI - Complete Type Definitions

// ============================================
// CORE SYSTEM TYPES
// ============================================

export type OperationMode = 'auto' | 'review' | 'blocked';
export type RiskLevel = 'low' | 'medium' | 'high';
export type ActionStatus = 'pending' | 'review' | 'approved' | 'rejected' | 'executed' | 'failed';
export type ModuleName = 'leads' | 'inbox' | 'content' | 'finance' | 'tasks' | 'ads' | 'orchestrator';

export interface AIAction {
  id: string;
  user_id: string;
  module: ModuleName;
  action_type: string;
  description: string;
  payload: Record<string, any>;
  status: ActionStatus;
  mode: OperationMode;
  risk_level: RiskLevel;
  executed_at: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  result: Record<string, any> | null;
  created_at: string;
}

export interface SystemEvent {
  id: string;
  user_id: string;
  event_type: string;
  source_module: ModuleName;
  target_modules: ModuleName[];
  data: Record<string, any>;
  processed: boolean;
  created_at: string;
}

export interface AIAgentConfig {
  id: string;
  user_id: string;
  agent_name: string;
  module: ModuleName;
  enabled: boolean;
  auto_mode: boolean;
  config: Record<string, any>;
  created_at: string;
}

// ============================================
// LEAD ENGINE TYPES
// ============================================

export type LeadStatus = 'new' | 'contacted' | 'engaged' | 'qualified' | 'converted' | 'rejected';
export type ActivityType = 'email_sent' | 'email_received' | 'call' | 'meeting' | 'note' | 'status_change' | 'ai_action';

export interface EnhancedLead {
  id: string;
  user_id: string;
  name: string | null;
  company: string | null;
  email: string | null;
  website: string | null;
  location: string | null;
  source_query: string | null;
  ai_score: number;
  lead_status: LeadStatus;
  last_contact_at: string | null;
  next_follow_up: string | null;
  enrichment_data: Record<string, any>;
  tags: string[];
  created_at: string;
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  user_id: string;
  activity_type: ActivityType;
  description: string | null;
  metadata: Record<string, any>;
  created_by: 'ai' | 'user';
  created_at: string;
}

export interface OutreachSequence {
  id: string;
  user_id: string;
  name: string;
  steps: Array<{
    step_number: number;
    delay_days: number;
    message_template: string;
    condition?: string;
  }>;
  active: boolean;
  created_at: string;
}

export interface LeadSequenceEnrollment {
  id: string;
  lead_id: string;
  sequence_id: string;
  current_step: number;
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  enrolled_at: string;
  completed_at: string | null;
}

// ============================================
// INBOX TYPES
// ============================================

export type MessageCategory = 'lead' | 'client' | 'support' | 'spam' | 'campaign' | 'uncategorized';
export type MessageStatus = 'open' | 'replied' | 'dismissed' | 'archived';
export type Sentiment = 'positive' | 'neutral' | 'negative' | 'urgent';

export interface InboxMessage {
  id: string;
  user_id: string;
  lead_id: string | null;
  sender_email: string;
  sender_name: string | null;
  subject: string;
  body: string;
  category: MessageCategory;
  status: MessageStatus;
  ai_summary: string | null;
  ai_suggested_reply: string | null;
  sentiment: Sentiment | null;
  auto_reply_sent: boolean;
  requires_review: boolean;
  received_at: string;
  replied_at: string | null;
}

export interface InboxReply {
  id: string;
  message_id: string;
  user_id: string;
  content: string;
  status: 'draft' | 'pending_review' | 'approved' | 'sent' | 'failed';
  sent_by: 'ai' | 'user';
  sent_at: string | null;
  created_at: string;
}

// ============================================
// CONTENT TYPES
// ============================================

export type Platform = 'instagram' | 'linkedin' | 'tiktok' | 'twitter' | 'facebook';
export type ContentStatus = 'draft' | 'review' | 'approved' | 'scheduled' | 'published' | 'rejected';

export interface ContentPost {
  id: string;
  user_id: string;
  platform: Platform;
  content: string;
  media_urls: string[];
  status: ContentStatus;
  scheduled_for: string | null;
  published_at: string | null;
  performance_metrics: {
    views?: number;
    likes?: number;
    comments?: number;
    shares?: number;
    engagement_rate?: number;
  };
  ai_generated: boolean;
  source_idea: string | null;
  tags: string[];
  created_at: string;
}

export interface ContentCalendar {
  id: string;
  user_id: string;
  date: string;
  platforms: Platform[];
  topic: string | null;
  status: 'planned' | 'in_progress' | 'completed';
  posts: Array<{
    post_id: string;
    platform: Platform;
    status: ContentStatus;
  }>;
  created_at: string;
}

export interface ContentIdea {
  id: string;
  user_id: string;
  idea: string;
  platforms: Platform[];
  generated_at: string;
  used: boolean;
  used_at: string | null;
}

// ============================================
// FINANCE TYPES
// ============================================

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  description: string;
  category: string | null;
  related_lead_id: string | null;
  related_campaign_id: string | null;
  date: string;
  recurring: boolean;
  metadata: Record<string, any>;
  created_at: string;
}

export interface FinancialReport {
  id: string;
  user_id: string;
  report_type: 'weekly' | 'monthly' | 'quarterly';
  period_start: string;
  period_end: string;
  summary: string;
  insights: {
    total_revenue: number;
    total_expenses: number;
    net_profit: number;
    top_revenue_source: string;
    top_expense_category: string;
    trends: string[];
  };
  recommendations: string[];
  generated_at: string;
}

// ============================================
// TASK TYPES
// ============================================

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'blocked';

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: number; // 0-100
  source_module: ModuleName | null;
  source_id: string | null;
  ai_generated: boolean;
  due_date: string | null;
  completed_at: string | null;
  assigned_to: 'ai' | 'user';
  metadata: Record<string, any>;
  created_at: string;
}

// ============================================
// ADS TYPES
// ============================================

export type AdPlatform = 'meta' | 'google' | 'tiktok' | 'linkedin' | 'other';
export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';
export type CreativeType = 'image' | 'video' | 'carousel' | 'text';

export interface AdCampaign {
  id: string;
  user_id: string;
  name: string;
  platform: AdPlatform;
  objective: string | null;
  budget: number | null;
  start_date: string | null;
  end_date: string | null;
  status: CampaignStatus;
  performance_metrics: {
    impressions?: number;
    clicks?: number;
    ctr?: number;
    conversions?: number;
    spend?: number;
    roi?: number;
  };
  ai_insights: string[];
  created_at: string;
}

export interface AdCreative {
  id: string;
  campaign_id: string;
  user_id: string;
  type: CreativeType;
  copy: string;
  media_urls: string[];
  cta: string | null;
  performance_metrics: {
    impressions?: number;
    clicks?: number;
    ctr?: number;
    conversions?: number;
  };
  ai_generated: boolean;
  status: 'draft' | 'active' | 'paused' | 'archived';
  created_at: string;
}

export interface CampaignIdea {
  id: string;
  user_id: string;
  idea: string;
  target_platform: AdPlatform | null;
  estimated_budget: number | null;
  generated_at: string;
  implemented: boolean;
}

// ============================================
// ORCHESTRATOR TYPES
// ============================================

export interface AgencyHealthScore {
  overall: number; // 0-100
  breakdown: {
    leads: number;
    inbox: number;
    content: number;
    finance: number;
    tasks: number;
    ads: number;
  };
  status: 'excellent' | 'good' | 'fair' | 'poor';
}

export interface DailyAISummary {
  date: string;
  health_score: AgencyHealthScore;
  actions_taken: {
    total: number;
    by_module: Record<ModuleName, number>;
    by_status: Record<ActionStatus, number>;
  };
  metrics: {
    revenue_today: number;
    leads_added: number;
    leads_contacted: number;
    content_published: number;
    tasks_completed: number;
    inbox_replied: number;
  };
  needs_review: {
    count: number;
    items: AIAction[];
  };
  suggestions: string[];
}

export interface CrossModuleInsight {
  id: string;
  type: string;
  description: string;
  modules_involved: ModuleName[];
  data: Record<string, any>;
  suggested_actions: Array<{
    module: ModuleName;
    action: string;
    priority: number;
  }>;
  created_at: string;
}
