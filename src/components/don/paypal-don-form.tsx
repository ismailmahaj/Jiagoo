"use client";

import { useMemo, useState } from "react";
import { formatCentsEur } from "@/lib/money";

type Props = {
  suggestedOnce: number[];
  suggestedMonthly: number[];
  monthlyEnabled: boolean;
  monthlyCustomEnabled: boolean;
  currencyLabel: string;
  sandbox: boolean;
};

type Tab = "once" | "monthly";

export function PaypalDonForm({
  suggestedOnce,
  suggestedMonthly,
  monthlyEnabled,
  monthlyCustomEnabled,
  currencyLabel,
  sandbox,
}: Props) {
  const [tab, setTab] = useState<Tab>("once");
  const [selected, setSelected] = useState<number | "custom">(suggestedOnce[1] ?? 25);
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const amountEuros = useMemo(() => {
    if (selected === "custom") {
      const n = Number(custom.replace(",", "."));
      return Number.isFinite(n) ? n : null;
    }
    return selected;
  }, [selected, custom]);

  const amountCents = amountEuros != null && amountEuros > 0 ? Math.round(amountEuros * 100) : null;

  async function submit() {
    setError(null);
    if (amountCents == null || amountCents < 100) {
      setError("Indiquez un montant d’au moins 1,00 €.");
      return;
    }
    setLoading(true);
    try {
      const endpoint =
        tab === "once" ? "/api/donations/paypal/create-order" : "/api/donations/paypal/create-subscription";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountEuros: amountCents / 100, currency: currencyLabel }),
      });
      const data = (await res.json()) as { approveUrl?: string; error?: string; message?: string };
      if (!res.ok || !data.approveUrl) {
        setError(data.error || "Impossible de démarrer le paiement.");
        setLoading(false);
        return;
      }
      window.location.href = data.approveUrl;
    } catch {
      setError("Erreur réseau. Réessayez.");
      setLoading(false);
    }
  }

  const amounts = tab === "once" ? suggestedOnce : suggestedMonthly;

  return (
    <div className="rounded-2xl border border-fhj-navy/10 bg-white p-6 shadow-sm md:p-8">
      {sandbox && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
          Mode sandbox PayPal — aucun paiement réel.
        </p>
      )}

      <div className="flex gap-2 rounded-lg bg-fhj-section p-1" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "once"}
          className={`flex-1 rounded-md px-3 py-2.5 text-sm font-semibold ${
            tab === "once" ? "bg-fhj-navy text-fhj-cream" : "text-fhj-navy/70 hover:bg-white/60"
          }`}
          onClick={() => {
            setTab("once");
            setSelected(suggestedOnce[1] ?? 25);
            setCustom("");
            setError(null);
          }}
        >
          Une fois
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "monthly"}
          disabled={!monthlyEnabled}
          className={`flex-1 rounded-md px-3 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
            tab === "monthly" ? "bg-fhj-navy text-fhj-cream" : "text-fhj-navy/70 hover:bg-white/60"
          }`}
          onClick={() => {
            setTab("monthly");
            setSelected(suggestedMonthly[1] ?? 10);
            setCustom("");
            setError(null);
          }}
        >
          Chaque mois
        </button>
      </div>

      {tab === "monthly" && (
        <p className="mt-4 text-sm leading-relaxed text-fhj-ink/80">
          Un don mensuel nous aide à prévoir un accompagnement régulier. Choisissez votre montant et gardez la
          possibilité d’arrêter les prochains prélèvements.
        </p>
      )}

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-fhj-navy">Montant</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {amounts.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setSelected(a)}
              className={`min-h-11 rounded-md border px-4 py-2 text-sm font-semibold ${
                selected === a
                  ? "border-fhj-gold bg-fhj-gold/15 text-fhj-navy"
                  : "border-fhj-navy/15 text-fhj-navy hover:border-fhj-gold/60"
              }`}
            >
              {a} €{tab === "monthly" ? "/mois" : ""}
            </button>
          ))}
          {(tab === "once" || monthlyCustomEnabled) && (
            <button
              type="button"
              onClick={() => setSelected("custom")}
              className={`min-h-11 rounded-md border px-4 py-2 text-sm font-semibold ${
                selected === "custom"
                  ? "border-fhj-gold bg-fhj-gold/15 text-fhj-navy"
                  : "border-fhj-navy/15 text-fhj-navy hover:border-fhj-gold/60"
              }`}
            >
              Autre montant
            </button>
          )}
        </div>
        {tab === "monthly" && !monthlyCustomEnabled && (
          <p className="mt-3 text-xs text-fhj-muted">
            Le montant libre mensuel n’est pas encore activé pour ce compte PayPal. Utilisez un montant suggéré ou un
            don ponctuel.
          </p>
        )}
        {selected === "custom" && (
          <label className="mt-4 block text-sm">
            Montant libre ({currencyLabel})
            <input
              type="text"
              inputMode="decimal"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              className="mt-1 w-full rounded-md border border-fhj-navy/20 px-3 py-2.5"
              placeholder="ex. 15"
            />
          </label>
        )}
      </fieldset>

      <div className="mt-6 rounded-lg border border-fhj-navy/10 bg-fhj-section/60 p-4 text-sm">
        <p className="font-semibold text-fhj-navy">Résumé</p>
        {amountCents != null ? (
          <>
            <p className="mt-2 text-fhj-ink/85">
              {tab === "once" ? (
                <>Don ponctuel de <strong>{formatCentsEur(amountCents)}</strong></>
              ) : (
                <>
                  Vous autorisez un don de <strong>{formatCentsEur(amountCents)}</strong> chaque mois. Vous pouvez
                  arrêter les prochains prélèvements à tout moment.
                </>
              )}
            </p>
            <p className="mt-2 text-xs text-fhj-muted">Paiement sécurisé via PayPal. Aucune carte n’est saisie sur ce site.</p>
          </>
        ) : (
          <p className="mt-2 text-fhj-muted">Choisissez un montant pour continuer.</p>
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={loading || amountCents == null}
        onClick={submit}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-md bg-fhj-gold px-5 text-sm font-semibold text-fhj-navy-deep disabled:opacity-50"
      >
        {loading ? "Redirection vers PayPal…" : "Continuer vers PayPal"}
      </button>
    </div>
  );
}
