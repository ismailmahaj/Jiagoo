"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminCancelSubButton({ subscriptionId }: { subscriptionId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function run() {
    if (!confirm("Résilier cet abonnement auprès de PayPal ? Les versements passés ne sont pas remboursés.")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/donations/paypal/cancel-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId, reason: "Résiliation administrateur" }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        alert(data.error || "Échec");
      } else {
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={run}
      className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-800 disabled:opacity-50"
    >
      {loading ? "…" : "Résilier"}
    </button>
  );
}
