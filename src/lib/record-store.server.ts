import type { SupabaseClient } from "@supabase/supabase-js";

import type { RecordEntry } from "@/content/record";
import { validEntry, type LiveRecord, type UpdateState } from "@/lib/updates";

export type Row = {
  id: string;
  created_at: string;
  state: UpdateState | "check";
  token_hash: string;
  entry: unknown;
};
export const CHECK_ID = "last-check";

/** The `record_updates` table is created by db/setup.sql, so the generated types may not know it yet. */
export async function table() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return (supabaseAdmin as unknown as SupabaseClient).from("record_updates");
}

export async function hash(value: string) {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(value, "utf8").digest("hex");
}

const NOTHING: LiveRecord = { entries: [], checked: null };
let cached: { at: number; value: LiveRecord } | null = null;
export const forgetCache = () => {
  cached = null;
};

/** Approved updates. If the database is slow, missing or empty, the site carries on with the entries it ships with. */
export async function loadUpdates(): Promise<LiveRecord> {
  if (cached && Date.now() - cached.at < 60_000) return cached.value;
  try {
    const query = (await table())
      .select("id, created_at, state, entry")
      .in("state", ["live", "check"])
      .order("created_at")
      .limit(500)
      .abortSignal(AbortSignal.timeout(2_000));
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    const rows = data as Pick<Row, "id" | "created_at" | "state" | "entry">[];
    const value = {
      entries: rows
        .filter((r) => r.state === "live")
        .map((r) => validEntry(r.entry))
        .filter((e): e is RecordEntry => e !== null),
      checked: rows.find((r) => r.id === CHECK_ID)?.created_at ?? null,
    };
    cached = { at: Date.now(), value };
    return value;
  } catch (err) {
    console.error("record updates unavailable", err);
    cached = { at: Date.now(), value: cached?.value ?? NOTHING };
    return cached.value;
  }
}
