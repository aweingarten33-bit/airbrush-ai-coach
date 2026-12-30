import { limitTo } from "@/lib/rate-limit";
import { emailFirm } from "@/lib/mail.server";
import { createServerFn } from "@tanstack/react-start";

import { SPONSOR } from "@/content/sponsor";

import {
  caseReviewSchema,
  CONSENT_WORDS,
  CONTACT_FOR_LABELS,
  DIAGNOSIS_LABELS,
} from "./case-review";

/** "sent" only when the firm's mail was accepted. "saved" means we have it but could not pass it on. */
export type SendResult = { status: "sent" | "saved" | "failed" | "draft" };

export const submitCaseReview = createServerFn({ method: "POST" })
  .middleware([limitTo(5)])
  .inputValidator((d) => caseReviewSchema.parse(d))
  .handler(async ({ data }): Promise<SendResult> => {
    // Until the firm has agreed to take these, nobody's diagnosis is stored or sent.
    if (!SPONSOR.approved) return { status: "draft" };
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("case_review_requests").insert({
      id,
      full_name: data.fullName,
      email: data.email,
      phone: data.phone,
      us_state: data.usState,
      contact_for: data.contactFor,
      diagnosis: data.diagnosis,
      talc_history: data.talcHistory,
      flagged_as_bot: data.trap !== "",
      consent_words: CONSENT_WORDS,
    });
    if (error) {
      console.error("case review insert failed", error.message);
      return { status: "failed" };
    }
    if (data.trap !== "") return { status: "sent" }; // a bot or a check: stored, not emailed

    const result = await emailFirm(
      {
        subject: "Someone sent their story from TalcAndMeso",
        text: [
          `Name: ${data.fullName}`,
          `Phone: ${data.phone || "not given"}`,
          `Email: ${data.email || "not given"}`,
          `Good time: ${data.bestTime || "not given"}`,
          `State: ${data.usState || "not given"}`,
          `Asking for: ${CONTACT_FOR_LABELS[data.contactFor]}`,
          `Diagnosis: ${DIAGNOSIS_LABELS[data.diagnosis]}`,
          "",
          data.talcHistory || "(They asked to be contacted and wrote nothing else.)",
          "",
          `They ticked the box on the form at ${new Date().toISOString()}. It said: "${CONSENT_WORDS}"`,
        ].join("\n"),
        ...(data.email ? { replyTo: data.email } : {}),
      },
      `case-review-${id}`,
    );
    if (!result.sent) console.error("CASE REVIEW NOT DELIVERED", id, JSON.stringify(result));
    return { status: result.sent ? "sent" : "saved" };
  });
