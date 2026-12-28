import Stripe from "stripe";

let client: Stripe | null = null;

export function stripeConfigured() {
  return !!process.env.STRIPE_SECRET_KEY;
}

// Clé secrète : uniquement côté serveur (jamais de préfixe NEXT_PUBLIC_).
export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY manquante dans .env.local");
  client ??= new Stripe(key);
  return client;
}
