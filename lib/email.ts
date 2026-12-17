import "server-only";

// Transactional e-mail through the Resend HTTP API (PLAN.md section 8). No SDK needed.
// ⚠ Until a domain is verified in Resend, it only delivers to the Resend account owner's address,
//   so customer e-mails fail quietly (logged) and orders are still saved.

type Mail = { to: string; subject: string; html: string; replyTo?: string };

export const isEmailConfigured = Boolean(process.env.RESEND_API_KEY);

export async function sendEmail({ to, subject, html, replyTo }: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn(`E-mail skipped (RESEND_API_KEY missing): ${subject}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Фамоза каталог <onboarding@resend.dev>",
        to: [to],
        subject,
        html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`E-mail to ${to.replace(/(.).*@/, "$1***@")} failed: ${res.status} ${await res.text()}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error("E-mail failed:", e instanceof Error ? e.message : e);
    return false;
  }
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
