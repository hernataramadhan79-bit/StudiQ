import { supabaseAdmin } from '$lib/server/db/supabase';
import { checkRateLimit, incrementUsageCounter } from '$lib/server/rate-limit';
import { KeyPoolManager } from '$lib/server/ai/key-pool';
import { SUMMARIZE_PROMPT, FLASHCARD_PROMPT } from '$lib/server/ai/prompts';
import { sanitizeForPrompt } from '$lib/server/ai/sanitize';
import pdfParse from 'pdf-parse';
import type { RequestHandler } from './$types';

const keyPool = new KeyPoolManager();

async function extractText(fileData: ArrayBuffer, fileName: string): Promise<string> {
  if (fileName.endsWith('.pdf')) {
    const pdfData = await pdfParse(Buffer.from(fileData));
    return pdfData.text;
  } else if (fileName.endsWith('.pptx') || fileName.endsWith('.docx')) {
    // For PPTX, we'd need a PPTX parser - fallback for now
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer: Buffer.from(fileData) });
    return result.value;
  }
  throw new Error('Unsupported file type');
}

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) return new Response('Unauthorized', { status: 401 });

  const rateLimit = await checkRateLimit(user.id, 'summarize');
  if (!rateLimit.allowed) {
    return new Response(JSON.stringify({ error: 'Monthly limit reached', resetAt: rateLimit.resetAt }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const body = await request.json();
  const { documentId } = body;

  if (!documentId) return new Response('Document ID required', { status: 400 });

  const { data: document, error: docError } = await supabaseAdmin
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .eq('user_id', user.id)
    .single();

  if (docError || !document) return new Response('Document not found', { status: 404 });
  if (document.type !== 'material') return new Response('Document is not study material', { status: 400 });

  // Check if already processed
  if (document.extracted_text) {
    return Response.json({ status: 'completed', documentId });
  }

  // Download file
  const { data: fileData, error: downloadError } = await supabaseAdmin.storage
    .from('documents')
    .download(document.storage_path);

  if (downloadError || !fileData) return new Response('Failed to download file', { status: 500 });

  // Extract text
  let extractedText: string;
  try {
    extractedText = await extractText(await fileData.arrayBuffer(), document.original_name);
  } catch (e) {
    console.error('Text extraction error:', e);
    return new Response('Failed to extract text', { status: 500 });
  }

  // Update document with extracted text
  await supabaseAdmin
    .from('documents')
    .update({ extracted_text: extractedText, page_count: Math.ceil(extractedText.length / 3000) })
    .eq('id', documentId);

  // Generate summary and flashcards
  const key = await keyPool.getKey('light');
  if (!key) return new Response('AI service unavailable', { status: 503 });

  const provider = keyPool.getProvider(key.provider);
  const sanitizedText = sanitizeForPrompt(extractedText, 8000);

  try {
    // Generate summary
    const summaryMessages = [
      { role: 'system', content: SUMMARIZE_PROMPT },
      { role: 'user', content: sanitizedText },
    ];
    const summary = await provider.completeChat(summaryMessages, key.apiKey);
    await keyPool.recordUsage(key.id, true);

    // Generate flashcards
    const flashcardMessages = [
      { role: 'system', content: FLASHCARD_PROMPT },
      { role: 'user', content: sanitizedText },
    ];
    const flashcardsJson = await provider.completeChat(flashcardMessages, key.apiKey);
    await keyPool.recordUsage(key.id, true);

    let flashcards: any[] = [];
    try {
      flashcards = JSON.parse(flashcardsJson);
    } catch {
      flashcards = [];
    }

    // Save flashcards
    if (flashcards.length > 0) {
      const flashcardRecords = flashcards.map((fc, idx) => ({
        document_id: documentId,
        question: fc.question,
        answer: fc.answer,
        order_idx: idx,
        is_ai_generated: true,
      }));
      await supabaseAdmin.from('flashcards').insert(flashcardRecords);
    }

    await incrementUsageCounter(user.id, 'summarize');

    return Response.json({ status: 'completed', documentId, summary, flashcardsCount: flashcards.length });
  } catch (e) {
    await keyPool.recordUsage(key.id, false);
    console.error('Summarize/flashcard error:', e);
    return new Response('Failed to generate summary and flashcards', { status: 500 });
  }
};