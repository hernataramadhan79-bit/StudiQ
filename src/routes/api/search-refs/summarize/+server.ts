import { supabaseAdmin } from '$lib/server/db/supabase';
import { KeyPoolManager } from '$lib/server/ai/key-pool';
import { SEARCH_SUMMARY_PROMPT } from '$lib/server/ai/prompts';
import { sanitizeForPrompt } from '$lib/server/ai/sanitize';
import type { RequestHandler } from './$types';

const keyPool = new KeyPoolManager();

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) return new Response('Unauthorized', { status: 401 });

  const body = await request.json();
  const { referenceId, paperIndex } = body;

  if (!referenceId || paperIndex === undefined) {
    return new Response('Missing parameters', { status: 400 });
  }

  const { data: ref, error } = await supabaseAdmin
    .from('references')
    .select('*')
    .eq('id', referenceId)
    .eq('user_id', user.id)
    .single();

  if (error || !ref) return new Response('Reference not found', { status: 404 });

  const paper = ref.source_data[paperIndex];
  if (!paper) return new Response('Paper not found', { status: 404 });

  const key = await keyPool.getKey('light');
  if (!key) return new Response('AI service unavailable', { status: 503 });

  const provider = keyPool.getProvider(key.provider);
  const abstract = sanitizeForPrompt(paper.abstract ?? '', 3000);

  const messages = [
    { role: 'system', content: SEARCH_SUMMARY_PROMPT },
    { role: 'user', content: `Judul: ${paper.title}\nPenulis: ${paper.authors}\nTahun: ${paper.year}\nAbstrak: ${abstract}` },
  ];

  try {
    const summary = await provider.completeChat(messages, key.apiKey);
    await keyPool.recordUsage(key.id, true);

    // Update reference with summary
    await supabaseAdmin
      .from('references')
      .update({ summary })
      .eq('id', referenceId);

    return Response.json({ summary });
  } catch (e) {
    await keyPool.recordUsage(key.id, false);
    console.error('Summarize error:', e);
    return new Response('Failed to summarize', { status: 500 });
  }
};