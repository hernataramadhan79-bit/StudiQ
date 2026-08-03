import pdfParse from 'pdf-parse';
import { supabaseAdmin } from '$lib/server/db/supabase';
import { KeyPoolManager } from '$lib/server/ai/key-pool';
import { FEEDBACK_PROMPT } from '$lib/server/ai/prompts';
import { sanitizeForPrompt } from '$lib/server/ai/sanitize';
import { checkRateLimit, incrementUsageCounter } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

const keyPool = new KeyPoolManager();

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) return new Response('Unauthorized', { status: 401 });

  // Check rate limit
  const rateLimit = await checkRateLimit(user.id, 'feedback');
  if (!rateLimit.allowed) {
    return new Response(JSON.stringify({ error: 'Monthly limit reached', resetAt: rateLimit.resetAt }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const body = await request.json();
  const { documentId } = body;

  if (!documentId) return new Response('Document ID required', { status: 400 });

  // Get document
  const { data: document, error: docError } = await supabaseAdmin
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .eq('user_id', user.id)
    .single();

  if (docError || !document) return new Response('Document not found', { status: 404 });
  if (document.type !== 'draft') return new Response('Document is not a draft', { status: 400 });

  // Download and extract text
  const { data: fileData, error: downloadError } = await supabaseAdmin.storage
    .from('documents')
    .download(document.storage_path);

  if (downloadError || !fileData) return new Response('Failed to download file', { status: 500 });

  let extractedText: string;
  try {
    if (document.original_name.endsWith('.pdf')) {
      const pdfData = await pdfParse(Buffer.from(await fileData.arrayBuffer()));
      extractedText = pdfData.text;
    } else if (document.original_name.endsWith('.docx')) {
      const mammoth = await import('mammoth');
      const result = await mammoth.extractRawText({ buffer: Buffer.from(await fileData.arrayBuffer()) });
      extractedText = result.value;
    } else {
      return new Response('Unsupported file type', { status: 400 });
    }
  } catch (e) {
    console.error('Text extraction error:', e);
    return new Response('Failed to extract text', { status: 500 });
  }

  // Update document with extracted text
  await supabaseAdmin
    .from('documents')
    .update({ extracted_text: extractedText })
    .eq('id', documentId);

  // Get API key and generate feedback
  const key = await keyPool.getKey('heavy');
  if (!key) return new Response('AI service unavailable', { status: 503 });

  const provider = keyPool.getProvider(key.provider);
  const sanitizedText = sanitizeForPrompt(extractedText, 6000);

  const messages = [
    { role: 'system', content: FEEDBACK_PROMPT },
    { role: 'user', content: `Berikut draft tulisan mahasiswa:\n\n${sanitizedText}` },
  ];

  try {
    const feedbackJson = await provider.completeChat(messages, key.apiKey);
    await keyPool.recordUsage(key.id, true);

    // Parse and validate JSON
    let feedback: any;
    try {
      feedback = JSON.parse(feedbackJson);
    } catch {
      // Fallback if JSON parsing fails
      feedback = {
        clarity: [],
        structure: [],
        consistency: [],
        grammar: [],
        overall: feedbackJson,
      };
    }

    // Save feedback
    await supabaseAdmin.from('feedback_results').insert({
      document_id: documentId,
      feedback_json: feedback,
    });

    // Increment usage counter
    await incrementUsageCounter(user.id, 'feedback');

    return Response.json({ feedback });
  } catch (e) {
    await keyPool.recordUsage(key.id, false);
    console.error('Feedback generation error:', e);
    return new Response('Failed to generate feedback', { status: 500 });
  }
};