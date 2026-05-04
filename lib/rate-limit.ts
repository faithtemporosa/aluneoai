import { createClient } from '@/lib/supabase/server';
import { LIMITS } from '@/lib/constants';

export { LIMITS };

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt?: Date;
}

export async function checkGenerationLimit(
  userId: string
): Promise<RateLimitResult> {
  const supabase = await createClient();

  // Get current generation count and check if we need to reset
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('daily_generations, last_generation_reset')
    .eq('id', userId)
    .single();

  if (error || !profile) {
    return { allowed: false, remaining: 0 };
  }

  const lastReset = new Date(profile.last_generation_reset);
  const now = new Date();
  const todayStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  // Reset counter if last reset was before today
  if (lastReset < todayStart) {
    await supabase
      .from('profiles')
      .update({
        daily_generations: 0,
        last_generation_reset: now.toISOString(),
      })
      .eq('id', userId);

    return {
      allowed: true,
      remaining: LIMITS.GENERATIONS_PER_DAY,
      resetAt: new Date(todayStart.getTime() + 24 * 60 * 60 * 1000),
    };
  }

  const remaining = LIMITS.GENERATIONS_PER_DAY - profile.daily_generations;
  const tomorrowStart = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

  return {
    allowed: remaining > 0,
    remaining: Math.max(0, remaining),
    resetAt: tomorrowStart,
  };
}

export async function incrementGenerationCount(userId: string): Promise<void> {
  const supabase = await createClient();

  await supabase.rpc('increment_generation_count', { user_uuid: userId });

  // Fallback if RPC doesn't exist
  const { data: profile } = await supabase
    .from('profiles')
    .select('daily_generations')
    .eq('id', userId)
    .single();

  if (profile) {
    await supabase
      .from('profiles')
      .update({ daily_generations: profile.daily_generations + 1 })
      .eq('id', userId);
  }
}
