import { createMiddleware } from "@tanstack/react-start";

const WINDOW_MS = 60_000;
const CLEANUP_MS = 5 * 60_000;

/** Counts each visitor's requests over the last minute. From the owner's investigation-assistant (server/lib/rate-limit.js). */
export function createRateLimiter(max: number, windowMs = WINDOW_MS) {
  const buckets = new Map<string, number[]>();
  let lastCleanup = Date.now();
  return (visitor: string) => {
    const now = Date.now();
    const recent = (hits: number[] = []) => hits.filter((t) => now - t < windowMs);
    if (now - lastCleanup > CLEANUP_MS) {
      for (const [key, hits] of buckets) if (!recent(hits).length) buckets.delete(key);
      lastCleanup = now;
    }
    const hits = recent(buckets.get(visitor));
    if (hits.length >= max) return true;
    buckets.set(visitor, [...hits, now]);
    return false;
  };
}

/**
 * Each proxy in front of the site adds the address it saw to the end; anything earlier could be made up.
 * TRUSTED_PROXIES says how many there are. With none, only the connection itself can be believed.
 */
export const visitorOf = (
  forwarded: string | undefined,
  socket?: string,
  proxies = Number(process.env["TRUSTED_PROXIES"] ?? 1),
) => (proxies > 0 ? forwarded?.split(",").at(-proxies)?.trim() : socket) || "unknown";

const DAY_MS = 86_400_000;

/** Put on every server function that uses the free AI or the database, so one visitor or bot cannot use it all up. */
export function limitTo(perMinute: number, perDay = Infinity) {
  const tooMany = createRateLimiter(perMinute);
  const tooManyToday = createRateLimiter(perDay, DAY_MS);
  const siteBusy = createRateLimiter(perMinute * 30); // everyone together
  return createMiddleware({ type: "function" }).server(async ({ next }) => {
    const { getRequestHeader, getRequestIP } = await import("@tanstack/react-start/server");
    const visitor = visitorOf(getRequestHeader("x-forwarded-for"), getRequestIP());
    if (tooMany(visitor) || siteBusy("all") || tooManyToday(visitor))
      throw new Error("Too many requests");
    return next();
  });
}
