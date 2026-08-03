import { supabaseAdmin } from '$lib/server/db/supabase';

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  keyPrefix: string;
}

const configs: Record<string, RateLimitConfig> = {
  brainstorm: { maxRequests: 20, windowMs: 24 * 60 * 60 * 1000, keyPrefix: 'rl:brainstorm' },
  feedback: { maxRequests: 3, windowMs: 30 * 24 * 60 * 60 * 1000, keyPrefix: 'rl:feedback' },
  search: { maxRequests: 5, windowMs: 30 * 24 * 60 * 60 * 1000, keyPrefix: 'rl:search' },
  summarize: { maxRequests: 2, windowMs: 30 * 24 * 60 * 60 * 1000, keyPrefix: 'rl:summarize' },
};

const memoryStore = new Map<string, { count: number; resetAt: number }>();

export async function checkRateLimit(
  userId: string,
  feature: keyof typeof configs
): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
  const config = configs[feature];
  const key = `${config.keyPrefix}:${userId}`;

  // Try database first (persistent across restarts)
  const periodStart = feature === 'brainstorm'
    ? new Date().toISOString().split('T')[0]
    : new Date().toISOString().slice(0, 7) + '-01';

  const { data: usage } = await supabaseAdmin
    .from('usage_counters')
    .select('count')
    .eq('user_id', userId)
    .eq('feature', feature)
    .eq('period_start', periodStart)
    .single();

  const currentCount = usage?.count ?? 0;
  const remaining = Math.max(0, config.maxRequests - currentCount);

  // Calculate reset time
  let resetAt: Date;
  if (feature === 'brainstorm') {
    resetAt = new Date();
    resetAt.setHours(24, 0, 0, 0);
  } else {
    resetAt = new Date();
    resetAt.setMonth(resetAt.getMonth() + 1);
    resetAt.setDate(1);
    resetAt.setHours(0, 0, 0, 0);
  }

  return {
    allowed: currentCount < config.maxRequests,
    remaining,
    resetAt,
  };
}

export async function incrementUsageCounter(
  userId: string,
  feature: keyof typeof configs
): Promise<void> {
  const periodStart = feature === 'brainstorm'
    ? new Date().toISOString().split('T')[0]
    : new Date().toISOString().slice(0, 7) + '-01';

  const { error } = await supabaseAdmin.rpc('increment_usage', {
    p_user_id: userId,
    p_feature: feature,
    p_period_start: periodStart,
  });

  if (error) {
    console.error('Failed to increment usage:', error);
    // Fallback to direct upsert
    await supabaseAdmin
      .from('usage_counters')
      .upsert({
        user_id: userId,
        feature,
        period_start: periodStart,
        count: 1,
      }, { onConflict: 'user_id,feature,period_start' });
  }
}

// Fallback in-memory rate limiter (for when DB is slow)
export function checkRateLimitMemory(
  userId: string,
  feature: keyof typeof configs
): { allowed: boolean; remaining: number; resetAt: Date } {
  const config = configs[feature];
  const key = `${config.keyPrefix}:${userId}`;
  const now = Date.now();

  let entry = memoryStore.get(key);
  if (!entry || entry.resetAt < now) {
    entry = { count: 0, resetAt: now + config.windowMs };
    memoryStore.set(key, entry);
  }

  entry.count++;
  const remaining = Math.max(0, config.maxRequests - entry.count);

  return {
    allowed: entry.count <= config.maxRequests,
    remaining,
    resetAt: new Date(entry.resetAt),
  };
}