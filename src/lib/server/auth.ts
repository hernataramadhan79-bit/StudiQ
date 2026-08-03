import { supabaseAdmin } from "$lib/server/db/supabase";
import type { Database } from "$lib/types/database";

type User = Database["public"]["Tables"]["users"]["Row"];

export async function getUser(userId: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data;
}

export async function createUser(userId: string, fullName: string | null = null): Promise<User> {
  const { data, error } = await supabaseAdmin
    .from("users")
    .insert({ id: userId, full_name: fullName })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateUserTier(userId: string, tier: "free" | "premium", subscriptionEnd?: Date): Promise<User> {
  const updates: Partial<User> = { tier };
  if (subscriptionEnd) updates.subscription_end = subscriptionEnd.toISOString();
  if (tier === "premium") updates.subscription_start = new Date().toISOString();

  const { data, error } = await supabaseAdmin
    .from("users")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getUserTier(userId: string): Promise<"free" | "premium"> {
  const user = await getUser(userId);
  if (!user) return "free";
  if (user.tier === "premium" && user.subscription_end) {
    const end = new Date(user.subscription_end);
    if (end < new Date()) return "free";
  }
  return user.tier;
}