import { json } from '@sveltejs/kit';
import { MidtransClient } from '$lib/server/billing/midtrans';
import { supabaseAdmin } from '$lib/server/db/supabase';
import type { RequestHandler } from './$types';

const midtrans = new MidtransClient();

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) return json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const url = await midtrans.createBillingPortal(user.id);
    return json({ url });
  } catch (e: any) {
    console.error('Portal error:', e);
    return json({ error: e.message }, { status: 500 });
  }
};