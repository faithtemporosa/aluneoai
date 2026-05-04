import Anthropic from '@anthropic-ai/sdk';
import type { Lead } from '@/types';

function getAnthropicClient() {
  return new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
}

const SYSTEM_PROMPT = `You are a professional sales assistant writing personalized cold outreach messages.

Guidelines:
- Keep messages short (2-3 sentences max)
- Be natural and conversational
- Focus on starting a genuine conversation, not hard selling
- Reference something specific about their business if possible
- End with an open-ended question
- NEVER use spam words like: "limited time", "act now", "exclusive offer", "don't miss out"
- NEVER be pushy or aggressive
- Sound like a real human, not a sales bot`;

export async function generateMessageWithClaude(
  lead: Lead,
  context?: string
): Promise<string> {
  const userPrompt = `Write a personalized outreach message for:
Name: ${lead.name || 'Unknown'}
Company: ${lead.company || 'Unknown'}
Website: ${lead.website || 'Not available'}
Location: ${lead.location || 'Not specified'}

${context ? `Context/Goal: ${context}` : 'Goal: Introduce services and start a conversation.'}

Write ONE short, personalized message (2-3 sentences). Be conversational and human.`;

  const anthropic = getAnthropicClient();
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 300,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  return textBlock && 'text' in textBlock
    ? textBlock.text
    : 'Failed to generate message';
}
