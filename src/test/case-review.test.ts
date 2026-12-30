import { describe, expect, it } from "vitest";

import { caseReviewSchema, formProblems } from "@/lib/case-review";
import { blank, OPERATOR, SPONSOR } from "@/content/sponsor";

const valid = { fullName: "Maria Alvarez", email: "maria@example.com", consent: true };

describe("case review request rules", () => {
  it("accepts a request with a name, an email and consent", () => {
    const parsed = caseReviewSchema.parse(valid);
    expect(parsed.contactFor).toBe("myself");
    expect(parsed.trap).toBe("");
  });

  it("rejects a request without a valid email", () => {
    expect(caseReviewSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
  });

  it("accepts a phone number instead of an email, but not neither", () => {
    expect(caseReviewSchema.safeParse({ ...valid, email: "", phone: "215 555 0100" }).success).toBe(
      true,
    );
    expect(caseReviewSchema.safeParse({ ...valid, email: "" }).success).toBe(false);
  });

  it("rejects a request without a name", () => {
    expect(caseReviewSchema.safeParse({ ...valid, fullName: " " }).success).toBe(false);
  });

  it("rejects a request when the visitor has not confirmed the notice", () => {
    expect(caseReviewSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });
});

describe("before the site goes live", () => {
  it("lists every problem in the form at once", () => {
    const found = formProblems({ fullName: "", phone: "", email: "", consent: false });
    expect(found.map((p) => p.field)).toEqual(["fullName", "phone", "consent"]);
    expect(
      formProblems({ fullName: "Ann Lee", phone: "", email: "ann@example.com", consent: true }),
    ).toEqual([]);
  });
  it("cannot be switched on while the privacy page has blanks", () => {
    if (SPONSOR.approved)
      for (const v of Object.values(OPERATOR)) expect(blank(v)).not.toContain("to be filled in");
  });
});
