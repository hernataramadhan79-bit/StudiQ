import { supabaseAdmin } from '$lib/server/db/supabase';
import type { RequestHandler } from './$types';

export const PATCH: RequestHandler = async ({ request, locals, params }) => {
  const user = locals.user;
  if (!user) return new Response('Unauthorized', { status: 401 });

  const flashcardId = params.docId; // actually flashcard id
  const body = await request.json();
  const { question, answer, delete: shouldDelete } = body;

  // Verify ownership via document
  const { data: flashcard } = await supabaseAdmin
    .from('flashcards')
    .select('id, document_id')
    .eq('id', flashcardId)
    .single();

  if (!flashcard) return new Response('Flashcard not found', { status: 404 });

  const { data: document } = await supabaseAdmin
    .from('documents')
    .select('user_id')
    .eq('id', flashcard.document_id)
    .single();

  if (!document || document.user_id !== user.id) {
    return new Response('Forbidden', { status: 403 });
  }

  if (shouldDelete) {
    const { error } = await supabaseAdmin.from('flashcards').delete().eq('id', flashcardId);
    if (error) return new Response('Failed to delete', { status: 500 });
    return Response.json({ deleted: true });
  }

  const { error } = await supabaseAdmin
    .from('flashcards')
    .update({ question, answer })
    .eq('id', flashcardId);

  if (error) return new Response('Failed to update', { status: 500 });

  return Response.json({ updated: true });
};