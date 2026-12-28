import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";

export function orderIdOf(session: Stripe.Checkout.Session) {
  return session.metadata?.order_id ?? session.client_reference_id ?? null;
}

// Confirme une session Stripe réellement payée. Appelée par le webhook ET au retour du client :
// la fonction SQL est idempotente, donc appeler deux fois ne crée jamais deux paiements.
// Renvoie : paid | already_paid | refund_needed | amount_mismatch | not_found | unpaid | no_order
export async function settlePaidSession(session: Stripe.Checkout.Session, eventId: string | null) {
  const orderId = orderIdOf(session);
  if (!orderId) return "no_order";
  if (session.payment_status !== "paid") return "unpaid";

  const paymentIntent =
    typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? null);

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("confirm_order_payment", {
    p_order_id: orderId,
    p_payment_intent: paymentIntent,
    p_event_id: eventId,
    p_amount: session.amount_total,
  });
  if (error) throw new Error(`confirm_order_payment : ${error.message}`);

  const outcome = String(data);

  // Argent encaissé mais commande impossible (plus de place, ou annulée) : remboursement automatique
  if (outcome === "refund_needed" && paymentIntent) {
    try {
      await getStripe().refunds.create({ payment_intent: paymentIntent }, { idempotencyKey: `refund_${paymentIntent}` });
    } catch (e) {
      // Déjà remboursé : on continue. Toute autre erreur remonte (Stripe réessaiera le webhook).
      if ((e as { code?: string })?.code !== "charge_already_refunded") throw e;
    }
    await admin.rpc("mark_payment_refunded", { p_payment_intent: paymentIntent, p_amount: session.amount_total ?? 0 });
  }

  if (outcome === "amount_mismatch") {
    console.error(`[stripe] Montant payé différent du total pour la commande ${orderId} : à vérifier dans Stripe.`);
  }
  return outcome;
}

// Session expirée ou abandonnée : libère les places.
export async function failSession(session: Stripe.Checkout.Session) {
  const orderId = orderIdOf(session);
  if (!orderId) return;
  await createAdminClient().rpc("fail_order_payment", { p_order_id: orderId });
}

// Au retour du client sur le site : on interroge Stripe directement. Ça évite d'attendre le webhook
// (et fonctionne même en local sans Stripe CLI).
export async function syncOrderPayment(sessionId: string) {
  const session = await getStripe().checkout.sessions.retrieve(sessionId);
  if (session.payment_status === "paid") return settlePaidSession(session, null);
  return "unpaid";
}
