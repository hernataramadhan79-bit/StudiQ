import { supabaseAdmin } from '$lib/server/db/supabase';
import { validateFileType, validateFileSize } from '$lib/server/ai/sanitize';
import type { RequestHandler } from './$types';

const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) return new Response('Unauthorized', { status: 401 });

  const formData = await request.formData();
  const file = formData.get('file') as File;
  const type = formData.get('type') as 'draft' | 'material';

  if (!file) return new Response('No file provided', { status: 400 });
  if (!type || !['draft', 'material'].includes(type)) return new Response('Invalid type', { status: 400 });

  // Validate size
  if (!validateFileSize(file.size, 10)) {
    return new Response('File too large. Max 10MB.', { status: 400 });
  }

  // Validate type by reading first bytes
  const buffer = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (!validateFileType(buffer, ALLOWED_TYPES)) {
    return new Response('Invalid file type. Only PDF, DOCX, PPTX allowed.', { status: 400 });
  }

  // Upload to Supabase Storage
  const fileExt = file.name.split('.').pop()?.toLowerCase() ?? 'bin';
  const fileName = `${crypto.randomUUID()}.${fileExt}`;
  const storagePath = `${user.id}/${fileName}`;

  const { error: uploadError } = await supabaseAdmin.storage
    .from('documents')
    .upload(storagePath, file, { cacheControl: '3600', upsert: false });

  if (uploadError) {
    console.error('Upload error:', uploadError);
    return new Response('Upload failed', { status: 500 });
  }

  // Create document record
  const { data: document, error: docError } = await supabaseAdmin
    .from('documents')
    .insert({
      user_id: user.id,
      type,
      original_name: file.name,
      storage_path: storagePath,
    })
    .select()
    .single();

  if (docError) {
    // Cleanup storage on DB error
    await supabaseAdmin.storage.from('documents').remove([storagePath]);
    console.error('Document insert error:', docError);
    return new Response('Failed to save document', { status: 500 });
  }

  return Response.json({ document });
};