import { supabaseAdmin } from '$lib/server/db/supabase';
import { GeminiProvider } from './providers/gemini';
import { OpenRouterProvider } from './providers/openrouter';
import type { ProviderAdapter } from './providers/base';

export interface KeyPoolEntry {
  id: string;
  provider: 'gemini' | 'openrouter';
  keyId: string;
  apiKey: string;
  requestsToday: number;
  resetAt: Date;
  status: 'active' | 'exhausted';
  modelTier: 'light' | 'heavy';
  priority: number;
}

export class KeyPoolManager {
  private pool: KeyPoolEntry[] = [];
  private providers: Map<string, ProviderAdapter> = new Map();
  private lastUsedIndex: Map<string, number> = new Map(); // per modelTier
  private initialized = false;

  constructor() {
    this.providers.set('gemini', new GeminiProvider());
    this.providers.set('openrouter', new OpenRouterProvider());
  }

  async initialize() {
    if (this.initialized) return;

    const { data, error } = await supabaseAdmin
      .from('api_key_pool')
      .select('*')
      .eq('status', 'active')
      .order('priority', { ascending: true });

    if (error) throw error;

    const now = new Date();
    this.pool = (data ?? [])
      .filter((k) => new Date(k.reset_at) > now)
      .map((k) => ({
        id: k.id,
        provider: k.provider,
        keyId: k.key_id,
        apiKey: k.api_key,
        requestsToday: k.requests_today,
        resetAt: new Date(k.reset_at),
        status: k.status,
        modelTier: k.model_tier,
        priority: k.priority,
      }));

    this.initialized = true;
  }

  private getProvider(providerName: string): ProviderAdapter {
    const provider = this.providers.get(providerName);
    if (!provider) throw new Error(`Provider ${providerName} not found`);
    return provider;
  }

  async getKey(modelTier: 'light' | 'heavy'): Promise<KeyPoolEntry> {
    await this.initialize();

    const candidates = this.pool
      .filter((k) => k.status === 'active' && k.modelTier === modelTier && k.resetAt > new Date())
      .sort((a, b) => {
        // Least used first, then by priority
        if (a.requestsToday !== b.requestsToday) return a.requestsToday - b.requestsToday;
        return a.priority - b.priority;
      });

    if (candidates.length === 0) {
      // Try fallback to other provider
      const fallbackCandidates = this.pool
        .filter((k) => k.status === 'active' && k.resetAt > new Date())
        .sort((a, b) => {
          if (a.requestsToday !== b.requestsToday) return a.requestsToday - b.requestsToday;
          return a.priority - b.priority;
        });

      if (fallbackCandidates.length === 0) {
        throw new Error('No available API keys in pool');
      }
      return fallbackCandidates[0];
    }

    return candidates[0];
  }

  async recordUsage(keyId: string, success: boolean) {
    const entry = this.pool.find((k) => k.id === keyId);
    if (!entry) return;

    if (!success) {
      // Mark as exhausted on failure (rate limit)
      entry.status = 'exhausted';
      await this.updateKeyStatus(entry.id, 'exhausted');
      return;
    }

    entry.requestsToday += 1;
    await this.incrementUsage(entry.id);
  }

  private async incrementUsage(keyId: string) {
    const { error } = await supabaseAdmin
      .from('api_key_pool')
      .update({ requests_today: supabaseAdmin.rpc('increment', { row_id: keyId }) })
      .eq('id', keyId);

    if (error) console.error('Failed to increment key usage:', error);
  }

  private async updateKeyStatus(keyId: string, status: 'active' | 'exhausted') {
    const { error } = await supabaseAdmin
      .from('api_key_pool')
      .update({ status })
      .eq('id', keyId);

    if (error) console.error('Failed to update key status:', error);
  }

  async refreshPool() {
    this.initialized = false;
    await this.initialize();
  }
}