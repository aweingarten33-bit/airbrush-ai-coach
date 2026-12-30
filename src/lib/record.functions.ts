import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { RecordEntry } from "@/content/record";
import { validEntry, type LiveRecord, type UpdateState } from "@/lib/updates";

export const getUpdates = createServerFn({ method: "GET" }).handler(
  async (): Promise<LiveRecord> => {
    const { loadUpdates } = await import("@/lib/record-store.server");
    return loadUpdates();
  },
);

// The email link carries an id and a secret, and works for 30 days. Only the secret's hash is stored.
const oldest = () => new Date(Date.now() - 30 * 86_400_000).toISOString();
const key = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,100}$/),
  token: z.string().regex(/^[a-f0-9]{64}$/),
});
export type ReviewItem = { entry: RecordEntry; state: UpdateState } | null;

export const getReview = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => key.parse(d))
  .handler(async ({ data }): Promise<ReviewItem> => {
    const { hash, table } = await import("@/lib/record-store.server");
    const { data: row, error } = await (
      await table()
    )
      .select("state, entry")
      .eq("id", data.id)
      .eq("token_hash", await hash(data.token))
      .gte("created_at", oldest())
      .maybeSingle();
    if (error) throw new Error("The update could not be loaded.");
    const entry = validEntry(row?.entry);
    return row && entry ? { entry, state: row.state as UpdateState } : null;
  });

export const decideReview = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => key.extend({ state: z.enum(["live", "skipped"]) }).parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { forgetCache, hash, table } = await import("@/lib/record-store.server");
    const { data: rows, error } = await (
      await table()
    )
      .update({ state: data.state })
      .eq("id", data.id)
      .eq("token_hash", await hash(data.token))
      .gte("created_at", oldest())
      .in("state", ["pending", "live", "skipped"])
      .select("id");
    if (error) console.error("review decision failed", error.message);
    forgetCache();
    return { ok: !error && rows?.length === 1 };
  });
