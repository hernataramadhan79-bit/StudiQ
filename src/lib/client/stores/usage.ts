import { writable, derived } from "svelte/store";
import type { Database } from "$lib/types/database";

type UsageCounter = Database["public"]["Tables"]["usage_counters"]["Row"];

export const usageStore = writable<Record<string, UsageCounter>>({});

export const usageRemaining = derived(
  [usageStore, tierStore],
  ([$usage, $tier]) => {
    if ($tier === "premium") return { brainstorm: Infinity, feedback: Infinity, search: Infinity, summarize: Infinity };

    const today = new Date().toISOString().split("T")[0];
    const thisMonth = today.slice(0, 7) + "-01";

    return {
      brainstorm: Math.max(0, 20 - ($usage[`brainstorm-${today}`]?.count ?? 0)),
      feedback: Math.max(0, 3 - ($usage[`feedback-${thisMonth}`]?.count ?? 0)),
      search: Math.max(0, 5 - ($usage[`search-${thisMonth}`]?.count ?? 0)),
      summarize: Math.max(0, 2 - ($usage[`summarize-${thisMonth}`]?.count ?? 0)),
    };
  }
);

import { tierStore } from "./auth";

export async function fetchUsage(userId: string) {
  const { supabase } = await import("$lib/client/db/supabase");
  const today = new Date().toISOString().split("T")[0];
  const thisMonth = today.slice(0, 7) + "-01";

  const { data } = await supabase
    .from("usage_counters")
    .select("*")
    .eq("user_id", userId)
    .in("period_start", [today, thisMonth]);

  if (data) {
    const map: Record<string, UsageCounter> = {};
    for (const row of data) {
      map[`${row.feature}-${row.period_start}`] = row;
    }
    usageStore.set(map);
  }
}

export async function incrementUsage(userId: string, feature: "brainstorm" | "feedback" | "search" | "summarize") {
  const periodStart = feature === "brainstorm"
    ? new Date().toISOString().split("T")[0]
    : new Date().toISOString().slice(0, 7) + "-01";

  const { supabase } = await import("$lib/client/db/supabase");

  const { error } = await supabase.rpc("increment_usage", {
    p_user_id: userId,
    p_feature: feature,
    p_period_start: periodStart,
  });

  if (!error) {
    await fetchUsage(userId);
  }
}