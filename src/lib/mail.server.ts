type Mail = { subject: string; text: string; replyTo?: string };

/** Sends through Resend. Reports a failure instead of throwing, so the caller can tell the visitor the truth. */
async function send(to: string | undefined, { subject, text, replyTo }: Mail, id: string) {
  const key = process.env["RESEND_API_KEY"];
  const from = process.env["MAIL_FROM"];
  if (!key || !to || !from) return { sent: false, reason: "email is not set up" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
        "idempotency-key": id,
      },
      body: JSON.stringify({ from, to, subject, text, ...(replyTo && { reply_to: replyTo }) }),
      signal: AbortSignal.timeout(15_000),
    });
    return res.ok ? { sent: true } : { sent: false, reason: `Resend answered ${res.status}` };
  } catch (error) {
    return { sent: false, reason: String(error) };
  }
}

/** Site matters, such as updates waiting for approval. */
export const emailOwner = (mail: Mail, id: string) => send(process.env["OWNER_EMAIL"], mail, id);

/** A visitor's story. The form names the law firm, so this must be the firm's own inbox. */
export const emailFirm = (mail: Mail, id: string) => send(process.env["INTAKE_EMAIL"], mail, id);
