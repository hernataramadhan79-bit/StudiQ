import { json } from '@sveltejs/kit';
import { MidtransClient } from '$lib/server/billing/midtrans';
import type { RequestHandler } from './$types';

const midtrans = new MidtransClient();

export const POST: RequestHandler = async ({ request }) => {
  try {
    const notification = await request.json();
    const result = await midtrans.handleWebhook(notification);
    return json(result);
  } catch (e: any) {
    console.error('Webhook error:', e);
    return json({ success: false, error: e.message }, { status: 500 });
  }
};