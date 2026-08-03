import { supabaseAdmin } from '$lib/server/db/supabase';
import { KeyPoolManager } from '$lib/server/ai/key-pool';
import { CITATION_PROMPT } from '$lib/server/ai/prompts';
import type { RequestHandler } from './$types';

const keyPool = new KeyPoolManager();

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) return new Response('Unauthorized', { status: 401 });

  const body = await request.json();
  const { referenceId, paperIndex, style } = body;

  if (!referenceId || paperIndex === undefined || !style) {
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
  const prompt = CITATION_PROMPT(style as 'APA' | 'MLA' | 'Chicago');
  const paperInfo = {
    title: paper.title,
    authors: paper.authors,
    year: paper.year,
    journal: paper.venue,
    doi: paper.doi,
    url: paper.url,
  };

  const messages = [
    { role: 'system', content: prompt },
    { role: 'user', content: JSON.stringify(paperInfo) },
  ];

  try {
    const citation = await provider.completeChat(messages, key.apiKey);
    await keyPool.recordUsage(key.id, true);

    // Update reference with citation
    const citations = ref.citations ?? {};
    citations[style.toLowerCase()] = citation.trim();
    await supabaseAdmin
      .from('references')
      .update({ citations })
      .eq('id', referenceId);

    return Response.json({ citation: citation.trim() });
  } catch (e) {
    await keyPool.recordUsage(key.id, false);
    console.error('Citation error:', e);
    return new Response('Failed to generate citation', { status: 500 });
  }
};