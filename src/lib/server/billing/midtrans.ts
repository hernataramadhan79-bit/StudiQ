import MidtransClient from 'midtrans-client';
import { supabaseAdmin } from '$lib/server/db/supabase';

export class MidtransClient {
  private snap: MidtransClient.Snap;
  private core: MidtransClient.CoreApi;

  constructor() {
    this.snap = new MidtransClient.Snap({
      isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
      serverKey: process.env.MIDTRANS_SERVER_KEY!,
      clientKey: process.env.MIDTRANS_CLIENT_KEY!,
    });

    this.core = new MidtransClient.CoreApi({
      isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
      serverKey: process.env.MIDTRANS_SERVER_KEY!,
      clientKey: process.env.MIDTRANS_CLIENT_KEY!,
    });
  }

  async createTransaction(params: {
    userId: string;
    email: string;
    fullName: string;
    plan: 'monthly';
    amount: number;
  }) {
    const orderId = `STUDIQ-${params.userId}-${Date.now()}`;

    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: params.amount,
      },
      customer_details: {
        email: params.email,
        first_name: params.fullName,
      },
      item_details: [
        {
          id: `studiq-${params.plan}`,
          price: params.amount,
          quantity: 1,
          name: `StudiQ Premium ${params.plan === 'monthly' ? 'Bulanan' : 'Tahunan'}`,
        },
      ],
      callbacks: {
        finish: `${process.env.APP_URL}/settings/billing?status=finish`,
        error: `${process.env.APP_URL}/settings/billing?status=error`,
        pending: `${process.env.APP_URL}/settings/billing?status=pending`,
      },
      expiry: {
        start_time: new Date().toISOString().slice(0, 19).replace('T', ' ') + ' +0700',
        unit: 'minutes',
        duration: 30,
      },
    };

    const transaction = await this.snap.createTransaction(parameter);
    return transaction.token;
  }

  async createBillingPortal(customerId: string) {
    return `${process.env.APP_URL}/settings/billing`;
  }

  async handleWebhook(notification: any) {
    const { order_id, transaction_status, fraud_status, payment_type } = notification;

    const userIdMatch = order_id.match(/STUDIQ-([a-f0-9-]+)-\d+/);
    if (!userIdMatch) return { success: false, error: 'Invalid order ID' };

    const userId = userIdMatch[1];

    if (transaction_status === 'settlement' || transaction_status === 'capture') {
      if (fraud_status === 'accept' || fraud_status === 'challenge') {
        const subscriptionEnd = new Date();
        subscriptionEnd.setMonth(subscriptionEnd.getMonth() + 1);

        await supabaseAdmin
          .from('users')
          .update({
            tier: 'premium',
            subscription_start: new Date().toISOString(),
            subscription_end: subscriptionEnd.toISOString(),
          })
          .eq('id', userId);

        return { success: true, action: 'upgrade' };
      }
    } else if (transaction_status === 'cancel' || transaction_status === 'deny' || transaction_status === 'expire') {
      return { success: true, action: 'none' };
    }

    return { success: true, action: 'none' };
  }
}