import { siteConfig } from "@/lib/site-config";
import { centsToEuroString } from "@/lib/money";

export type PaypalEnv = "sandbox" | "live";

const TOKEN_CACHE: { token?: string; expiresAt?: number; env?: PaypalEnv } = {};

export function paypalEnv(): PaypalEnv {
  return siteConfig.donations.paypalMode;
}

export function paypalConfigured(): boolean {
  return siteConfig.donations.paypalConfigured;
}

function baseUrl(env: PaypalEnv = paypalEnv()): string {
  return env === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
}

export function publicClientId(): string | null {
  return process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID?.trim() || process.env.PAYPAL_CLIENT_ID?.trim() || null;
}

async function getAccessToken(env: PaypalEnv = paypalEnv()): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID?.trim();
  const secret = process.env.PAYPAL_CLIENT_SECRET?.trim();
  if (!clientId || !secret) {
    throw new Error("PayPal non configuré (PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET).");
  }

  if (TOKEN_CACHE.token && TOKEN_CACHE.env === env && TOKEN_CACHE.expiresAt && TOKEN_CACHE.expiresAt > Date.now() + 30_000) {
    return TOKEN_CACHE.token;
  }

  const auth = Buffer.from(`${clientId}:${secret}`).toString("base64");
  const res = await fetch(`${baseUrl(env)}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("[paypal] oauth failed", res.status);
    throw new Error(`PayPal OAuth échoué (${res.status}).`);
  }

  const data = (await res.json()) as { access_token: string; expires_in: number };
  TOKEN_CACHE.token = data.access_token;
  TOKEN_CACHE.env = env;
  TOKEN_CACHE.expiresAt = Date.now() + data.expires_in * 1000;
  return data.access_token;
}

export async function paypalRequest<T>(
  path: string,
  options: { method?: string; body?: unknown; preferredIdempotencyKey?: string } = {},
  env: PaypalEnv = paypalEnv(),
): Promise<T> {
  const token = await getAccessToken(env);
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (options.preferredIdempotencyKey) {
    headers["PayPal-Request-Id"] = options.preferredIdempotencyKey;
  }

  const res = await fetch(`${baseUrl(env)}${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }

  if (!res.ok) {
    console.error("[paypal] API error", path, res.status);
    throw new Error(`PayPal API ${res.status} sur ${path}`);
  }

  return json as T;
}

export async function createDonationOrder(params: {
  amountCents: number;
  currency: string;
  returnUrl: string;
  cancelUrl: string;
  customId: string;
}): Promise<{ id: string; approveUrl: string | null }> {
  const value = centsToEuroString(params.amountCents);
  const currency = params.currency.toUpperCase();

  const order = await paypalRequest<{
    id: string;
    links?: { rel: string; href: string }[];
  }>("/v2/checkout/orders", {
    method: "POST",
    preferredIdempotencyKey: `don-${params.customId}`,
    body: {
      intent: "CAPTURE",
      purchase_units: [
        {
          custom_id: params.customId,
          description: "Don — Fondation Hassen Jiagoo",
          amount: {
            currency_code: currency,
            value,
          },
        },
      ],
      application_context: {
        brand_name: "Fondation Hassen Jiagoo",
        landing_page: "NO_PREFERENCE",
        user_action: "PAY_NOW",
        return_url: params.returnUrl,
        cancel_url: params.cancelUrl,
        shipping_preference: "NO_SHIPPING",
      },
    },
  });

  const approveUrl = order.links?.find((l) => l.rel === "approve")?.href ?? null;
  return { id: order.id, approveUrl };
}

export async function captureOrder(orderId: string) {
  return paypalRequest<{
    id: string;
    status: string;
    payer?: { email_address?: string; name?: { given_name?: string; surname?: string }; payer_id?: string };
    purchase_units?: {
      payments?: {
        captures?: {
          id: string;
          status: string;
          amount?: { value: string; currency_code: string };
          seller_receivable_breakdown?: {
            paypal_fee?: { value: string };
            net_amount?: { value: string };
          };
        }[];
      };
    }[];
  }>(`/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
    method: "POST",
    body: {},
  });
}

export async function getOrder(orderId: string) {
  return paypalRequest<{
    id: string;
    status: string;
    purchase_units?: { amount?: { value: string; currency_code: string }; custom_id?: string }[];
  }>(`/v2/checkout/orders/${encodeURIComponent(orderId)}`);
}

/** Produit catalogue pour abonnements (réutilisé). */
export async function ensureDonationProduct(): Promise<string> {
  const existing = process.env.PAYPAL_PRODUCT_ID?.trim();
  if (existing) return existing;

  const product = await paypalRequest<{ id: string }>("/v1/catalogs/products", {
    method: "POST",
    preferredIdempotencyKey: "fhj-donation-product-v1",
    body: {
      name: "Don mensuel Fondation Hassen Jiagoo",
      description: "Don récurrent mensuel",
      type: "SERVICE",
      category: "CHARITY",
    },
  });
  return product.id;
}

export async function createBillingPlan(params: {
  productId: string;
  amountCents: number;
  currency: string;
}): Promise<string> {
  const value = centsToEuroString(params.amountCents);
  const plan = await paypalRequest<{ id: string }>("/v1/billing/plans", {
    method: "POST",
    preferredIdempotencyKey: `fhj-plan-${params.amountCents}-${params.currency}-${paypalEnv()}`,
    body: {
      product_id: params.productId,
      name: `Don mensuel ${value} ${params.currency.toUpperCase()}`,
      description: `Don de ${value} ${params.currency.toUpperCase()} chaque mois`,
      status: "ACTIVE",
      billing_cycles: [
        {
          frequency: { interval_unit: "MONTH", interval_count: 1 },
          tenure_type: "REGULAR",
          sequence: 1,
          total_cycles: 0,
          pricing_scheme: {
            fixed_price: {
              value,
              currency_code: params.currency.toUpperCase(),
            },
          },
        },
      ],
      payment_preferences: {
        auto_bill_outstanding: true,
        setup_fee_failure_action: "CANCEL",
        payment_failure_threshold: 3,
      },
    },
  });
  return plan.id;
}

export async function createSubscription(params: {
  planId: string;
  customId: string;
  returnUrl: string;
  cancelUrl: string;
}): Promise<{ id: string; approveUrl: string | null }> {
  const sub = await paypalRequest<{
    id: string;
    links?: { rel: string; href: string }[];
  }>("/v1/billing/subscriptions", {
    method: "POST",
    preferredIdempotencyKey: `sub-${params.customId}`,
    body: {
      plan_id: params.planId,
      custom_id: params.customId,
      application_context: {
        brand_name: "Fondation Hassen Jiagoo",
        user_action: "SUBSCRIBE_NOW",
        return_url: params.returnUrl,
        cancel_url: params.cancelUrl,
        shipping_preference: "NO_SHIPPING",
      },
    },
  });
  const approveUrl = sub.links?.find((l) => l.rel === "approve")?.href ?? null;
  return { id: sub.id, approveUrl };
}

export async function getSubscription(subscriptionId: string) {
  return paypalRequest<{
    id: string;
    status: string;
    plan_id?: string;
    subscriber?: { email_address?: string; name?: { given_name?: string; surname?: string } };
    billing_info?: { last_payment?: { amount?: { value: string; currency_code: string }; time?: string } };
  }>(`/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`);
}

export async function cancelSubscription(subscriptionId: string, reason: string) {
  await paypalRequest(`/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`, {
    method: "POST",
    body: { reason },
  });
}

/** Vérification signature webhook PayPal (transmission verification API). */
export async function verifyWebhookSignature(params: {
  authAlgo: string;
  certUrl: string;
  transmissionId: string;
  transmissionSig: string;
  transmissionTime: string;
  webhookId: string;
  webhookEvent: unknown;
}): Promise<boolean> {
  const result = await paypalRequest<{ verification_status: string }>("/v1/notifications/verify-webhook-signature", {
    method: "POST",
    body: {
      auth_algo: params.authAlgo,
      cert_url: params.certUrl,
      transmission_id: params.transmissionId,
      transmission_sig: params.transmissionSig,
      transmission_time: params.transmissionTime,
      webhook_id: params.webhookId,
      webhook_event: params.webhookEvent,
    },
  });
  return result.verification_status === "SUCCESS";
}

export function parseEuroToCents(value: string): number {
  const [w, f = "00"] = value.split(".");
  return Number(w) * 100 + Number((f + "00").slice(0, 2));
}
