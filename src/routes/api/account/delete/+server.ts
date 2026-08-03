import { json } from '@sveltejs/kit';
import { supabaseAdmin } from '$lib/server/db/supabase';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) return json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { password } = body;

  if (!password) return json({ error: 'Password required' }, { status: 400 });

  // Verify password by attempting to sign in
  const { data: signInData, error: signInError } = await supabaseAdmin.auth.admin.signInWithPassword({
    email: user.email!,
    password,
  });

  if (signInError || !signInData.user) {
    return json({ error: 'Invalid password' }, { status: 401 });
  }

  // Delete all user data via RPC function
  const { error: deleteError } = await supabaseAdmin.rpc('delete_user_account', {
    p_user_id: user.id,
  });

  if (deleteError) {
    console.error('Delete user data error:', deleteError);
    return json({ error: 'Failed to delete user data' }, { status: 500 });
  }

  // Delete auth user
  const { error: authDeleteError } = await supabaseAdmin.auth.admin.deleteUser(user.id);

  if (authDeleteError) {
    console.error('Delete auth user error:', authDeleteError);
    return json({ error: 'Failed to delete account' }, { status: 500 });
  }

  // Delete storage files
  const { data: files } = await supabaseAdmin.storage
    .from('documents')
    .list(user.id);

  if (files && files.length > 0) {
    const filePaths = files.map(f => `${user.id}/${f.name}`);
    await supabaseAdmin.storage.from('documents').remove(filePaths);
  }

  return json({ success: true });
};