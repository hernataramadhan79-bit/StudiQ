import { json } from '@sveltejs/kit';
import { supabaseAdmin } from '$lib/server/db/supabase';
import { getUser } from '$lib/server/auth';
import { KeyPoolManager } from '$lib/server/ai/key-pool';
import { BRAINSTORM_PROMPT } from '$lib/server/ai/prompts';
import { sanitizeInput } from '$lib/server/ai/sanitize';
import type { RequestHandler } from './$types';

const keyPool = new KeyPoolManager();

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) return json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { sessionId, messages } = body;

  if (!sessionId || !messages?.length) {
    return json({ error: 'Invalid request' }, { status: 400 });
  }

  // Verify session ownership
  const { data: session } = await supabaseAdmin
    .from('chat_sessions')
    .select('id')
    .eq('id', sessionId)
    .eq('user_id', user.id)
    .single();

  if (!session) {
    return json({ error: 'Session not found' }, { status: 404 });
  }

  // Get API key
  const key = await keyPool.getKey('heavy');
  if (!key) {
    return json({ error: 'AI service temporarily unavailable' }, { status: 503 });
  }

  // Build conversation history
  const conversation = messages.slice(-10).map((m: any) => ({
    role: m.role,
    content: sanitizeInput(m.content),
  }));

  // Add system prompt
  const systemPrompt = BRAINSTORM_PROMPT;
  const fullMessages = [
    { role: 'system', content: systemPrompt },
    ...conversation,
  ];

  try {
    const provider = keyPool.getProvider(key.provider);
    const stream = await provider.streamChat(fullMessages, key.apiKey);

    // Record usage
    await keyPool.recordUsage(key.id, true);

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    await keyPool.recordUsage(key.id, false);
    console.error('Brainstream error:', error);
    return json({ error: 'Failed to generate response' }, { status: 500 });
  }
};