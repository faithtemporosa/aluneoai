-- ============================================
-- COMBINED MIGRATIONS FOR AGENCYOS AI
-- Run this entire file in Supabase SQL Editor
-- ============================================

-- ============================================
-- MIGRATION 001: Initial Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users profile (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  ai_provider TEXT DEFAULT 'openai' CHECK (ai_provider IN ('openai', 'claude')),
  daily_generations INT DEFAULT 0,
  last_generation_reset TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT,
  company TEXT,
  email TEXT,
  website TEXT,
  location TEXT,
  source_query TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  generated_message TEXT NOT NULL,
  ai_provider TEXT CHECK (ai_provider IN ('openai', 'claude')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_leads_user_id ON leads(user_id);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_lead_id ON messages(lead_id);
CREATE INDEX IF NOT EXISTS idx_messages_user_id ON messages(user_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Leads policies
CREATE POLICY "Users can view own leads" ON leads
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own leads" ON leads
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own leads" ON leads
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own leads" ON leads
  FOR DELETE USING (auth.uid() = user_id);

-- Messages policies
CREATE POLICY "Users can view own messages" ON messages
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own messages" ON messages
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own messages" ON messages
  FOR DELETE USING (auth.uid() = user_id);

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to reset daily generation count
CREATE OR REPLACE FUNCTION public.check_and_reset_daily_generations(user_uuid UUID)
RETURNS INT AS $$
DECLARE
  current_count INT;
  last_reset TIMESTAMP WITH TIME ZONE;
BEGIN
  SELECT daily_generations, last_generation_reset
  INTO current_count, last_reset
  FROM profiles
  WHERE id = user_uuid;

  -- Reset if last reset was before today (UTC)
  IF last_reset < DATE_TRUNC('day', NOW() AT TIME ZONE 'UTC') THEN
    UPDATE profiles
    SET daily_generations = 0, last_generation_reset = NOW()
    WHERE id = user_uuid;
    RETURN 0;
  END IF;

  RETURN current_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- MIGRATION 002: AgencyOS AI Complete Schema
-- ============================================

-- AI Actions - Central log of all AI decisions and actions
CREATE TABLE IF NOT EXISTS ai_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  module TEXT NOT NULL CHECK (module IN ('leads', 'inbox', 'content', 'finance', 'tasks', 'ads', 'orchestrator')),
  action_type TEXT NOT NULL,
  description TEXT NOT NULL,
  payload JSONB,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'review', 'approved', 'rejected', 'executed', 'failed')),
  mode TEXT DEFAULT 'auto' CHECK (mode IN ('auto', 'review', 'blocked')),
  risk_level TEXT DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high')),
  executed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  result JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- System Events - Event stream for cross-module triggers
CREATE TABLE IF NOT EXISTS system_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  event_type TEXT NOT NULL,
  source_module TEXT NOT NULL,
  target_modules TEXT[],
  data JSONB NOT NULL,
  processed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AI Agents Config - Per-user AI agent settings
CREATE TABLE IF NOT EXISTS ai_agents_config (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  agent_name TEXT NOT NULL,
  module TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  auto_mode BOOLEAN DEFAULT true,
  config JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, agent_name)
);

-- Add AI scoring and automation to leads
ALTER TABLE leads ADD COLUMN IF NOT EXISTS ai_score INTEGER DEFAULT 0 CHECK (ai_score >= 0 AND ai_score <= 100);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS lead_status TEXT DEFAULT 'new' CHECK (lead_status IN ('new', 'contacted', 'engaged', 'qualified', 'converted', 'rejected'));
ALTER TABLE leads ADD COLUMN IF NOT EXISTS last_contact_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS next_follow_up TIMESTAMP WITH TIME ZONE;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS enrichment_data JSONB DEFAULT '{}';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- Lead Activities - Track all interactions
CREATE TABLE IF NOT EXISTS lead_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('email_sent', 'email_received', 'call', 'meeting', 'note', 'status_change', 'ai_action')),
  description TEXT,
  metadata JSONB DEFAULT '{}',
  created_by TEXT DEFAULT 'ai',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Outreach Sequences - Automated follow-up campaigns
CREATE TABLE IF NOT EXISTS outreach_sequences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  steps JSONB NOT NULL,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Lead Sequence Enrollments
CREATE TABLE IF NOT EXISTS lead_sequence_enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE NOT NULL,
  sequence_id UUID REFERENCES outreach_sequences(id) ON DELETE CASCADE NOT NULL,
  current_step INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'cancelled')),
  enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Inbox Messages
CREATE TABLE IF NOT EXISTS inbox_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  sender_email TEXT NOT NULL,
  sender_name TEXT,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT DEFAULT 'uncategorized' CHECK (category IN ('lead', 'client', 'support', 'spam', 'campaign', 'uncategorized')),
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'replied', 'dismissed', 'archived')),
  ai_summary TEXT,
  ai_suggested_reply TEXT,
  sentiment TEXT CHECK (sentiment IN ('positive', 'neutral', 'negative', 'urgent')),
  auto_reply_sent BOOLEAN DEFAULT false,
  requires_review BOOLEAN DEFAULT false,
  received_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  replied_at TIMESTAMP WITH TIME ZONE
);

-- Inbox Replies
CREATE TABLE IF NOT EXISTS inbox_replies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  message_id UUID REFERENCES inbox_messages(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'approved', 'sent', 'failed')),
  sent_by TEXT DEFAULT 'ai',
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Content Posts (enhanced)
CREATE TABLE IF NOT EXISTS content_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('instagram', 'linkedin', 'tiktok', 'twitter', 'facebook')),
  content TEXT NOT NULL,
  media_urls TEXT[] DEFAULT '{}',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'approved', 'scheduled', 'published', 'rejected')),
  scheduled_for TIMESTAMP WITH TIME ZONE,
  published_at TIMESTAMP WITH TIME ZONE,
  performance_metrics JSONB DEFAULT '{}',
  ai_generated BOOLEAN DEFAULT true,
  source_idea TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Content Calendar
CREATE TABLE IF NOT EXISTS content_calendar (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  platforms TEXT[] NOT NULL,
  topic TEXT,
  status TEXT DEFAULT 'planned' CHECK (status IN ('planned', 'in_progress', 'completed')),
  posts JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Content Ideas - AI-generated content ideas
CREATE TABLE IF NOT EXISTS content_ideas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  idea TEXT NOT NULL,
  platforms TEXT[] NOT NULL,
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  used BOOLEAN DEFAULT false,
  used_at TIMESTAMP WITH TIME ZONE
);

-- Transactions (enhanced)
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  amount DECIMAL(10, 2) NOT NULL,
  description TEXT NOT NULL,
  category TEXT,
  related_lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  related_campaign_id UUID,
  date DATE NOT NULL,
  recurring BOOLEAN DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Financial Reports - AI-generated insights
CREATE TABLE IF NOT EXISTS financial_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  report_type TEXT NOT NULL CHECK (report_type IN ('weekly', 'monthly', 'quarterly')),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  summary TEXT NOT NULL,
  insights JSONB NOT NULL,
  recommendations TEXT[],
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tasks (enhanced with AI generation)
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done', 'blocked')),
  priority INTEGER DEFAULT 50 CHECK (priority >= 0 AND priority <= 100),
  source_module TEXT CHECK (source_module IN ('leads', 'inbox', 'content', 'finance', 'ads', 'ai_orchestrator')),
  source_id UUID,
  ai_generated BOOLEAN DEFAULT false,
  due_date TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  assigned_to TEXT DEFAULT 'ai',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ad Campaigns
CREATE TABLE IF NOT EXISTS ad_campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('meta', 'google', 'tiktok', 'linkedin', 'other')),
  objective TEXT,
  budget DECIMAL(10, 2),
  start_date DATE,
  end_date DATE,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed', 'cancelled')),
  performance_metrics JSONB DEFAULT '{}',
  ai_insights TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ad Creatives
CREATE TABLE IF NOT EXISTS ad_creatives (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID REFERENCES ad_campaigns(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('image', 'video', 'carousel', 'text')),
  copy TEXT NOT NULL,
  media_urls TEXT[] DEFAULT '{}',
  cta TEXT,
  performance_metrics JSONB DEFAULT '{}',
  ai_generated BOOLEAN DEFAULT true,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Campaign Ideas - AI-generated campaign concepts
CREATE TABLE IF NOT EXISTS campaign_ideas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  idea TEXT NOT NULL,
  target_platform TEXT,
  estimated_budget DECIMAL(10, 2),
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  implemented BOOLEAN DEFAULT false
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_ai_actions_user_status ON ai_actions(user_id, status);
CREATE INDEX IF NOT EXISTS idx_ai_actions_module ON ai_actions(module, status);
CREATE INDEX IF NOT EXISTS idx_system_events_processed ON system_events(processed, created_at);
CREATE INDEX IF NOT EXISTS idx_lead_activities_lead_id ON lead_activities(lead_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inbox_messages_status ON inbox_messages(user_id, status);
CREATE INDEX IF NOT EXISTS idx_content_posts_scheduled ON content_posts(user_id, scheduled_for);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(user_id, status, priority DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions(user_id, date DESC);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE ai_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_agents_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_sequence_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE inbox_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE inbox_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_creatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_ideas ENABLE ROW LEVEL SECURITY;

-- Create policies for all tables
CREATE POLICY "Users can manage own ai_actions" ON ai_actions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own system_events" ON system_events FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own ai_agents_config" ON ai_agents_config FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own lead_activities" ON lead_activities FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own outreach_sequences" ON outreach_sequences FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own lead_sequence_enrollments" ON lead_sequence_enrollments FOR ALL USING (auth.uid() IN (SELECT user_id FROM leads WHERE id = lead_id));
CREATE POLICY "Users can manage own inbox_messages" ON inbox_messages FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own inbox_replies" ON inbox_replies FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own content_posts" ON content_posts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own content_calendar" ON content_calendar FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own content_ideas" ON content_ideas FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own transactions" ON transactions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own financial_reports" ON financial_reports FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own tasks" ON tasks FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own ad_campaigns" ON ad_campaigns FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own ad_creatives" ON ad_creatives FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own campaign_ideas" ON campaign_ideas FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Function to create AI action
CREATE OR REPLACE FUNCTION create_ai_action(
  p_user_id UUID,
  p_module TEXT,
  p_action_type TEXT,
  p_description TEXT,
  p_payload JSONB DEFAULT '{}',
  p_risk_level TEXT DEFAULT 'low'
)
RETURNS UUID AS $$
DECLARE
  action_id UUID;
  action_mode TEXT;
BEGIN
  -- Determine mode based on risk level
  action_mode := CASE
    WHEN p_risk_level = 'high' THEN 'review'
    WHEN p_risk_level = 'medium' THEN 'review'
    ELSE 'auto'
  END;

  INSERT INTO ai_actions (user_id, module, action_type, description, payload, mode, risk_level, status)
  VALUES (p_user_id, p_module, p_action_type, p_description, p_payload, action_mode, p_risk_level,
          CASE WHEN action_mode = 'auto' THEN 'executed' ELSE 'review' END)
  RETURNING id INTO action_id;

  RETURN action_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to emit system event
CREATE OR REPLACE FUNCTION emit_system_event(
  p_user_id UUID,
  p_event_type TEXT,
  p_source_module TEXT,
  p_data JSONB
)
RETURNS UUID AS $$
DECLARE
  event_id UUID;
BEGIN
  INSERT INTO system_events (user_id, event_type, source_module, data)
  VALUES (p_user_id, p_event_type, p_source_module, p_data)
  RETURNING id INTO event_id;

  RETURN event_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
