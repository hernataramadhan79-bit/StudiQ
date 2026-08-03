import { createServerClient } from '@supabase/ssr';
import type { Handle } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { supabaseAdmin } from '$lib/server/db/supabase';
import { getUser } from '$lib/server/auth';

export const handleAuth: Handle = async ({ event, resolve }) => {
  // Create Supabase server client
  const supabase = createServerClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return event.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            event.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // Get session
  const { data: { session } } = await supabase.auth.getSession();

  let user = null;
  if (session?.user) {
    user = await getUser(session.user.id);
  }

  event.locals.supabase = supabase;
  event.locals.session = session;
  event.locals.user = user;

  return resolve(event);
};

export const handle: Handle = sequence(handleAuth);

// Type declarations
declare global {
  namespace App {
    interface Locals {
      supabase: ReturnType<typeof createServerClient>;
      session: import('@supabase/supabase-js').Session | null;
      user: import('$lib/types/database').Database['public']['Tables']['users']['Row'] | null;
    }
  }
}