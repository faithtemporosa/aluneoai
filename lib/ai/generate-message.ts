import type { Lead, AIProvider } from '@/types';
import { generateMessageWithOpenAI } from './openai';
import { generateMessageWithClaude } from './claude';

export async function generateMessage(
  lead: Lead,
  provider: AIProvider,
  context?: string
): Promise<string> {
  if (provider === 'claude') {
    return generateMessageWithClaude(lead, context);
  }
  return generateMessageWithOpenAI(lead, context);
}
