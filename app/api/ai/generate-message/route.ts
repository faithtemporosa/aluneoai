import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateMessage } from '@/lib/ai/generate-message';
import { checkGenerationLimit, incrementGenerationCount } from '@/lib/rate-limit';
import type { Lead, AIProvider } from '@/types';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check rate limit
    const rateLimit = await checkGenerationLimit(user.id);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: `Daily limit reached (${rateLimit.remaining}/${50} remaining). Resets at midnight UTC.`,
        },
        { status: 429 }
      );
    }

    const { leadId, context } = await request.json();

    if (!leadId) {
      return NextResponse.json(
        { error: 'Lead ID is required' },
        { status: 400 }
      );
    }

    // Fetch the lead
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .select('*')
      .eq('id', leadId)
      .eq('user_id', user.id)
      .single();

    if (leadError || !lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    // Get user's preferred AI provider
    const { data: profile } = await supabase
      .from('profiles')
      .select('ai_provider')
      .eq('id', user.id)
      .single();

    const provider: AIProvider = profile?.ai_provider || 'openai';

    // Generate the message
    const message = await generateMessage(lead as Lead, provider, context);

    // Save the message to the database
    const { error: saveError } = await supabase.from('messages').insert({
      lead_id: leadId,
      user_id: user.id,
      generated_message: message,
      ai_provider: provider,
    });

    if (saveError) {
      console.error('Failed to save message:', saveError);
      // Don't fail the request, just log the error
    }

    // Increment generation count
    await incrementGenerationCount(user.id);

    return NextResponse.json({
      message,
      provider,
      remaining: rateLimit.remaining - 1,
    });
  } catch (error) {
    console.error('Message generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate message' },
      { status: 500 }
    );
  }
}
