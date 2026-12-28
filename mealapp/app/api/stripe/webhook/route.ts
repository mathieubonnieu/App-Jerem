import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { failSession, settlePaidSession } from "@/lib/payments";

export const runtime = "nodejs";

// Stripe appelle cette adresse après chaque paiement. La signature prouve que l'appel vient bien de Stripe.
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) {
    return NextResponse.json({ error: "Webhook non configuré" }, { status: 400 });
  }

  // Le corps doit rester BRUT (texte) : la signature est calculée dessus.
  const body = await request.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, secret);
  } catch {
    return NextResponse.json({ error: "Signature invalide" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await settlePaidSession(event.data.object as Stripe.Checkout.Session, event.id);
        break;
      case "checkout.session.expired":
      case "checkout.session.async_payment_failed":
        await failSession(event.data.object as Stripe.Checkout.Session);
        break;
      default:
        break; // autres événements : ignorés
    }
  } catch (e) {
    console.error("[stripe webhook]", event.type, e);
    // 500 : Stripe réessaiera automatiquement plus tard
    return NextResponse.json({ error: "Erreur de traitement" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
