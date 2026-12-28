"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe, stripeConfigured } from "@/lib/stripe";
import { formatDay, hhmm } from "@/lib/dates";
import { isExpired } from "@/lib/orders";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Adresse publique du site (pour revenir de la page de paiement Stripe)
async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

type PayRow = {
  id: string;
  customer_id: string;
  status: string;
  total_cents: number;
  created_at: string;
  stripe_session_id: string | null;
  service_days: { service_date: string };
  slots: { start_time: string };
  order_items: { dish_name: string; quantity: number }[];
};

// Envoie le client sur la page de paiement sécurisée Stripe.
export async function startCheckout(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) redirect("/orders");
  if (!stripeConfigured()) redirect(`/orders/${id}?error=${encodeURIComponent("Le paiement en ligne n’est pas encore configuré.")}`);

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) redirect(`/login?next=/orders/${id}`);

  const { data } = await supabase
    .from("orders")
    .select("id, customer_id, status, total_cents, created_at, stripe_session_id, service_days(service_date), slots(start_time), order_items(dish_name, quantity)")
    .eq("id", id)
    .maybeSingle();
  const order = data as unknown as PayRow | null;

  // Le montant vient de la base, jamais du navigateur. Seul le propriétaire peut payer.
  if (!order || order.customer_id !== user.id) redirect("/orders");
  if (order.status !== "pending_payment" || isExpired(order)) redirect(`/orders/${id}`);

  const stripe = getStripe();
  let url: string | null = null;

  try {
    // Session déjà ouverte (le client revient sur « Payer ») : on la réutilise
    if (order.stripe_session_id) {
      const existing = await stripe.checkout.sessions.retrieve(order.stripe_session_id);
      if (existing.status === "open" && existing.url) url = existing.url;
    }

    if (!url) {
      const origin = await siteUrl();
      const description =
        `${formatDay(order.service_days.service_date)} à ${hhmm(order.slots.start_time)} · ` +
        order.order_items.map((it) => `${it.quantity} × ${it.dish_name}`).join(", ");

      const session = await stripe.checkout.sessions.create(
        {
          mode: "payment",
          locale: "fr",
          client_reference_id: order.id,
          customer_email: user.email ?? undefined,
          metadata: { order_id: order.id },
          payment_intent_data: { metadata: { order_id: order.id }, description: `Commande Pit Stop ${order.id.slice(0, 8)}` },
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: "eur",
                unit_amount: order.total_cents,
                product_data: { name: "Commande Pit Stop", description },
              },
            },
          ],
          success_url: `${origin}/orders/${order.id}?paid=1`,
          cancel_url: `${origin}/orders/${order.id}?canceled=1`,
          expires_at: Math.floor(Date.now() / 1000) + 31 * 60, // Stripe impose 30 min minimum
        },
        { idempotencyKey: `checkout_${order.id}_${order.stripe_session_id ?? "first"}` },
      );

      await createAdminClient().from("orders").update({ stripe_session_id: session.id }).eq("id", order.id);
      url = session.url;
    }
  } catch (e) {
    console.error("[stripe] création de la session de paiement :", e);
    redirect(`/orders/${id}?error=${encodeURIComponent("Impossible d’ouvrir la page de paiement. Réessaie dans un instant.")}`);
  }

  if (!url) redirect(`/orders/${id}?error=${encodeURIComponent("Page de paiement indisponible. Réessaie.")}`);
  redirect(url);
}

// Paiement de TEST : actif seulement si DEV_FAKE_PAYMENT=true dans .env.local
// ET si le réglage a été activé dans la base (voir migration 04). À retirer avec Stripe.
export async function fakePay(formData: FormData) {
  if (process.env.DEV_FAKE_PAYMENT !== "true") redirect("/orders");

  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.rpc("dev_pay_order", { p_order_id: id });

  revalidatePath("/orders", "layout");
  redirect(`/orders/${id}${error ? `?error=${encodeURIComponent(error.message)}` : ""}`);
}
