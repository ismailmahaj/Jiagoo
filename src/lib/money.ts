/** Montants en centimes entiers — jamais de float pour l’argent. */

export function eurosToCents(euros: number | string): number | null {
  const normalized =
    typeof euros === "number"
      ? Number.isFinite(euros) && euros > 0
        ? euros.toFixed(2)
        : ""
      : euros.replace(",", ".").trim();
  if (!normalized || !/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const [whole, frac = ""] = normalized.split(".");
  const cents = Number(whole) * 100 + Number((frac + "00").slice(0, 2));
  if (!Number.isInteger(cents) || cents <= 0) return null;
  return cents;
}

export function centsToEuroString(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, "0");
  return `${sign}${whole}.${frac}`;
}

export function formatCentsEur(cents: number, locale = "fr-FR"): string {
  return (cents / 100).toLocaleString(locale, { style: "currency", currency: "EUR" });
}

/** CSV safe : préfixe anti-formule Excel */
export function csvSafeCell(value: string | number | null | undefined): string {
  const s = value == null ? "" : String(value);
  if (/^[=+\-@]/.test(s)) return `'${s}`;
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}
