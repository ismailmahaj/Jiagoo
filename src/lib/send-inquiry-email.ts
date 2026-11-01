/** Notification interne minimale — aucune donnée sensible dans les logs. */

export async function notifyStaffInquiry(opts: {
  subject: string;
  kind: string;
  referenceId: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const key = process.env.RESEND_API_KEY?.trim();
  const to = process.env.INQUIRY_NOTIFY_EMAIL?.trim() || process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  const from = process.env.RESEND_FROM?.trim() || "noreply@example.com";

  if (!key || !to) {
    console.info(`[inquiry] ${opts.kind} reçue id=${opts.referenceId} (e-mail non configuré)`);
    return { sent: false, reason: "email_not_configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: opts.subject,
        text: `Nouvelle demande (${opts.kind}). Référence interne : ${opts.referenceId}. Consultez l’administration pour les détails.`,
      }),
    });
    if (!res.ok) {
      console.error("[inquiry] échec envoi notification", res.status);
      return { sent: false, reason: "provider_error" };
    }
    return { sent: true };
  } catch {
    console.error("[inquiry] erreur réseau notification");
    return { sent: false, reason: "network_error" };
  }
}
