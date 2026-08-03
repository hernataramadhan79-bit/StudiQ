import { json } from '@sveltejs/kit';
import { supabaseAdmin } from '$lib/server/db/supabase';
import { MidtransClient } from '$lib/server/billing/midtrans';
import type { RequestHandler } from './$types';

const midtrans = new MidtransClient();

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) return json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { plan } = body;

  if (plan !== 'monthly') return json({ error: 'Invalid plan' }, { status: 400 });

  try {
    const snapToken = await midtrans.createTransaction({
      userId: user.id,
      email: user.email!,
      fullName: user.full_name ?? 'Pengguna',
      plan: 'monthly',
      amount: 29000, // Rp 29,000
    });

    return json({ snapToken, redirectUrl: `https://app.sandbox.midtrans.com/snap/v2/vtweb/${snapToken}` });
  } catch (e: any) {
    console.error('Checkout error:', e);
    return json({ error: e.message ?? 'Failed to create transaction' }, { status: 500 });
  }
};