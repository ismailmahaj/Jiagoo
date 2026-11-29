"use client";

import { useState } from "react";

export function CancelSubscriptionForm({
  subscriptionId,
  token,
}: {
  subscriptionId: string;
  token: string;
}) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function cancel() {
    if (!confirm("Confirmer l’arrêt des prochains prélèvements ?")) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/donations/paypal/cancel-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId, token }),
      });
      const data = (await res.json()) as { error?: string; note?: string; status?: string };
      if (!res.ok) {
        setError(data.error || "Échec");
        setLoading(false);
        return;
      }
      setDone(true);
      setNote(data.note || null);
    } catch {
      setError("Erreur réseau");
    }
    setLoading(false);
  }

  if (done) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-950">
        <p className="font-semibold">Abonnement résilié</p>
        {note && <p className="mt-2 text-sm">{note}</p>}
      </div>
    );
  }

  return (
    <div>
      {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
      <button
        type="button"
        disabled={loading}
        onClick={cancel}
        className="rounded-md border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-900 disabled:opacity-50"
      >
        {loading ? "Résiliation…" : "Arrêter les prochains prélèvements"}
      </button>
    </div>
  );
}