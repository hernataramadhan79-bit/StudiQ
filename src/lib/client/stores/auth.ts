import { browser } from "$app/environment";
import { writable, derived } from "svelte/store";
import type { User } from "$lib/types/database";

export const userStore = writable<User | null>(null);
export const tierStore = derived(userStore, ($user) => $user?.tier ?? "free");

export async function loadUser() {
  if (!browser) return;
  try {
    const { supabase } = await import("$lib/client/db/supabase");
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const { data } = await supabase.from("users").select("*").eq("id", session.user.id).single();
      userStore.set(data);
    } else {
      userStore.set(null);
    }
  } catch {
    userStore.set(null);
  }
}

export function clearUser() {
  userStore.set(null);
}