import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "$lib/types/database";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);