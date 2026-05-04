export interface Lead {
  id: string;
  user_id: string;
  name: string | null;
  company: string | null;
  email: string | null;
  website: string | null;
  location: string | null;
  source_query: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  lead_id: string;
  user_id: string;
  generated_message: string;
  ai_provider: 'openai' | 'claude';
  created_at: string;
}

export interface Profile {
  id: string;
  email: string | null;
  ai_provider: 'openai' | 'claude';
  daily_generations: number;
  last_generation_reset: string;
  created_at: string;
}

export interface LeadSearchResult {
  name: string;
  company: string;
  email: string | null;
  website: string | null;
  location: string | null;
}

export interface GenerateMessageRequest {
  leadId: string;
  context?: string;
}

export interface GenerateMessageResponse {
  message: string;
  provider: 'openai' | 'claude';
}

export type AIProvider = 'openai' | 'claude';
