import OpenAI from 'openai';
import type { Lead } from '@/types';

function getOpenAIClient() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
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

export async function generateMessageWithOpenAI(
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

  const openai = getOpenAIClient();
  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: 300,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content || 'Failed to generate message';
}
