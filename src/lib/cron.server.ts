import { createHash, timingSafeEqual } from "node:crypto";

/** True when the daily schedule sent our own secret. */
export function isCron(request: Request) {
  const secret = process.env["CRON_SECRET"];
  const sent = /^Bearer (\S+)$/.exec(request.headers.get("authorization") ?? "")?.[1];
  const digest = (v: string) => createHash("sha256").update(v).digest();
  return Boolean(secret && sent) && timingSafeEqual(digest(sent!), digest(secret!));
}
