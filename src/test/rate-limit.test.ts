import { describe, expect, it } from "vitest";

import { createRateLimiter, visitorOf } from "@/lib/rate-limit";

describe("rate limit", () => {
  it("stops one busy visitor and leaves the others alone", () => {
    const tooMany = createRateLimiter(2);
    expect([tooMany("a"), tooMany("a"), tooMany("a"), tooMany("b")]).toEqual([
      false,
      false,
      true,
      false,
    ]);
  });
  it("trusts only the address our own host added", () => {
    expect(visitorOf("6.6.6.6, 1.2.3.4")).toBe("1.2.3.4");
    expect(visitorOf(undefined)).toBe("unknown");
  });
});
