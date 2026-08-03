import { supabaseAdmin } from '$lib/server/db/supabase';
import { checkRateLimit, incrementUsageCounter } from '$lib/server/rate-limit';
import { KeyPoolManager } from '$lib/server/ai/key-pool';
import { SEARCH_SUMMARY_PROMPT, CITATION_PROMPT } from '$lib/server/ai/prompts';
import { sanitizeForPrompt } from '$lib/server/ai/sanitize';
import type { RequestHandler } from './$types';

const keyPool = new KeyPoolManager();

async function searchSemanticScholar(query: string, limit: number = 10) {
  const url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&limit=${limit}&fields=title,authors,year,abstract,venue,doi,url,citationCount`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Semantic Scholar API error');
  return response.json();
}

async function searchCrossRef(query: string, limit: number = 10) {
  const url = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=${limit}&select=title,author,published-print,abstract,container-title,DOI,URL`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('CrossRef API error');
  return response.json();
}

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) return new Response('Unauthorized', { status: 401 });

  const rateLimit = await checkRateLimit(user.id, 'search');
  if (!rateLimit.allowed) {
    return new Response(JSON.stringify({ error: 'Monthly limit reached', resetAt: rateLimit.resetAt }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const body = await request.json();
  const { query } = body;

  if (!query || query.trim().length < 3) {
    return new Response('Query too short', { status: 400 });
  }

  try {
    // Try Semantic Scholar first, fallback to CrossRef
    let results: any[] = [];
    try {
      const ssData = await searchSemanticScholar(query);
      results = (ssData.data ?? []).map((paper: any) => ({
        title: paper.title,
        authors: paper.authors?.map((a: any) => a.name).join(', ') ?? 'Unknown',
        year: paper.year,
        abstract: paper.abstract ?? '',
        venue: paper.venue,
        doi: paper.doi,
        url: paper.url,
        citationCount: paper.citationCount,
        source: 'semantic_scholar',
      }));
    } catch {
      // Fallback to CrossRef
      const crData = await searchCrossRef(query);
      results = (crData.message?.items ?? []).map((item: any) => ({
        title: item.title?.[0] ?? 'Untitled',
        authors: item.author?.map((a: any) => `${a.given} ${a.family}`).join(', ') ?? 'Unknown',
        year: item['published-print']?.['date-parts']?.[0]?.[0] ?? new Date().getFullYear(),
        abstract: item.abstract ?? '',
        venue: item['container-title']?.[0],
        doi: item.DOI,
        url: item.URL,
        citationCount: item['is-referenced-by-count'] ?? 0,
        source: 'crossref',
      }));
    }

    // Save to user's references
    const { data: savedRef } = await supabaseAdmin
      .from('references')
      .insert({
        user_id: user.id,
        query: query.trim(),
        source_data: results,
      })
      .select()
      .single();

    await incrementUsageCounter(user.id, 'search');

    return Response.json({ referenceId: savedRef?.id, results });
  } catch (e) {
    console.error('Search error:', e);
    return new Response('Search failed', { status: 500 });
  }
};