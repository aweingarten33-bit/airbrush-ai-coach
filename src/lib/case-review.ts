import { z } from "zod";

import { SPONSOR } from "@/content/sponsor";

/** The words beside the tick box. Saved with each story, so there is a record of what the person agreed to. */
export const CONSENT_WORDS = `Yes. TalcAndMeso may save what I wrote, including health details, and send it to ${SPONSOR.firm}. The firm may contact me about it by phone or email.`;

/** No line breaks, so nobody can fake extra lines in the email these end up in. */
const oneLine = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .regex(/^[^\r\n]*$/, "Please keep this to one line.");

/** Rules for sending a story to the law firm. Shared by the form and the server. */
export const caseReviewSchema = z
  .object({
    fullName: oneLine(120).min(2, "Please enter your name."),
    email: z
      .union([z.literal(""), z.string().trim().email("Please check the email address.").max(200)])
      .default(""),
    phone: oneLine(40).default(""),
    bestTime: oneLine(120).default(""),
    usState: oneLine(60).default(""),
    contactFor: z.enum(["myself", "family_member", "loved_one_passed"]).default("myself"),
    diagnosis: z.enum(["mesothelioma", "other", "unsure"]).default("unsure"),
    talcHistory: z
      .string()
      .trim()
      .max(12_000, "That is a little too long. Please keep it under 12,000 characters.")
      .default(""),
    consent: z.literal(true, {
      error: "Please tick the box so we have your permission to pass this on.",
    }),
    // Hidden field a person leaves empty; bots tend to fill it.
    trap: z.string().max(200).default(""),
  })
  .refine((v) => v.email || v.phone.replace(/\D/g, "").length >= 10, {
    message: "Please leave a phone number or an email address.",
    path: ["phone"],
  });

export type CaseReviewInput = z.input<typeof caseReviewSchema>;

/** Every problem at once, in the order of the form. Zod alone would hide the contact check until the rest is right. */
export function formProblems(v: {
  fullName: string;
  email: string;
  phone: string;
  consent: boolean;
}): { field: "fullName" | "phone" | "email" | "consent"; message: string }[] {
  const email = v.email.trim();
  return [
    v.fullName.trim().length < 2 && { field: "fullName", message: "Please enter your name." },
    v.phone.replace(/\D/g, "").length < 10 &&
      !email && { field: "phone", message: "Please leave a phone number or an email address." },
    email &&
      !z.string().email().safeParse(email).success && {
        field: "email",
        message: "Please check the email address.",
      },
    !v.consent && { field: "consent", message: "Please tick the box if you want this sent." },
  ].filter(Boolean) as ReturnType<typeof formProblems>;
}

export const CONTACT_FOR_LABELS = {
  myself: "Myself",
  family_member: "Someone in my family",
  loved_one_passed: "Someone who has died",
} as const;

export const DIAGNOSIS_LABELS = {
  mesothelioma: "Yes, mesothelioma",
  other: "No, or a different diagnosis",
  unsure: "Waiting, not sure, or not answered",
} as const;
