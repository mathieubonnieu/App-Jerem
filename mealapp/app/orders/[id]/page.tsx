import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OrderTicket from "@/components/OrderTicket";
import Notice from "@/components/ui/Notice";
import { Button, ButtonLink } from "@/components/ui/Button";
import { formatPrice } from "@/lib/allergens";
import { formatDay, hhmm } from "@/lib/dates";
import { isExpired, statusBadge, PENDING_MINUTES } from "@/lib/orders";
import { stripeConfigured } from "@/lib/stripe";
import { syncOrderPayment } from "@/lib/payments";
import { fakePay, startCheckout } from "./actions";

export const dynamic = "force-dynamic";

type OrderRow = {
  id: string;
  status: string;
  total_cents: number;
  pickup_code: string;
  qr_token: string;
  pickup_name: string | null;
  created_at: string;
  stripe_session_id: string | null;
  service_days: { service_date: string };
  slots: { start_time: string };
  order_items: { dish_name: string; quantity: number; order_item_options: { option_name: string }[] }[];
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; paid?: string; canceled?: string }>;
}) {
  const { id } = await params;
  const { error, paid, canceled } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect(`/login?next=/orders/${id}`);

  const SELECT =
    "id, status, total_cents, pickup_code, qr_token, pickup_name, created_at, stripe_session_id, service_days(service_date), slots(start_time), order_items(dish_name, quantity, order_item_options(option_name))";
  const load = async () => {
    const { data } = await supabase.from("orders").select(SELECT).eq("id", id).maybeSingle();
    return data as unknown as OrderRow | null;
  };

  let order = await load();
  if (!order) notFound();

  // Retour de la page de paiement : on vérifie auprès de Stripe, sans attendre le webhook.
  // (Aussi pour une commande « expirée » : un paiement tardif peut encore être validé.)
  let syncFailed = false;
  if (order.status === "pending_payment" && order.stripe_session_id && stripeConfigured()) {
    try {
      const outcome = await syncOrderPayment(order.stripe_session_id);
      if (outcome !== "unpaid") order = (await load()) ?? order;
    } catch (e) {
      console.error("[stripe] vérification du paiement :", e);
      syncFailed = true;
    }
  }

  const badge = statusBadge(order);
  const expired = isExpired(order);
  const canShowCode = order.status === "paid" || order.status === "picked_up";
  const stripeOn = stripeConfigured();
  const fakePayEnabled = !stripeOn && process.env.DEV_FAKE_PAYMENT === "true";

  const items = (order.order_items ?? []).map((it) => ({
    dish_name: it.dish_name,
    quantity: it.quantity,
    options: (it.order_item_options ?? []).map((o) => o.option_name),
  }));

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-5 pb-16 pt-6">
      <Link href="/orders" className="text-sm font-semibold text-umeboshi hover:underline">← Mes commandes</Link>

      <div className="mb-5 mt-3 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold leading-tight">Ta commande</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${badge.tone}`}>{badge.label}</span>
      </div>

      <Notice error={error} />
      {canceled && order.status === "pending_payment" && !expired && (
        <p className="mb-4 rounded-2xl bg-sesame/60 p-3 text-sm font-medium">
          Paiement annulé. Tes places restent gardées quelques minutes, tu peux réessayer.
        </p>
      )}
      {paid && order.status === "pending_payment" && (
        <p className="mb-4 rounded-2xl bg-sesame/60 p-3 text-sm font-medium">
          {syncFailed
            ? "On n’arrive pas à confirmer ton paiement pour l’instant. Recharge la page dans quelques secondes."
            : "Paiement en cours de confirmation… Recharge la page dans quelques secondes."}
        </p>
      )}

      {canShowCode ? (
        <>
          {order.status === "paid" && (
            <p className="mb-4 rounded-2xl bg-edamame/40 p-3 text-sm font-medium">
              Montre ce code au retrait. Il ne sert qu’une seule fois.
            </p>
          )}
          <OrderTicket
            order={{
              qr_token: order.qr_token,
              pickup_code: order.pickup_code,
              pickup_name: order.pickup_name,
              total_cents: order.total_cents,
              service_date: order.service_days.service_date,
              start_time: order.slots.start_time,
              items,
            }}
          />
        </>
      ) : (
        <div className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-nori/10">
          <div>
            <p className="text-sm text-nori/60">Retrait</p>
            <p className="font-display text-xl font-bold first-letter:uppercase">
              {formatDay(order.service_days.service_date)} à {hhmm(order.slots.start_time)}
            </p>
          </div>
          {items.map((it, i) => (
            <div key={i}>
              <p className="font-semibold">{it.quantity} × {it.dish_name}</p>
              {it.options.length > 0 && <p className="text-sm text-nori/60">{it.options.join(" · ")}</p>}
            </div>
          ))}
          <p className="border-t border-nori/10 pt-3 font-display text-2xl font-extrabold">{formatPrice(order.total_cents)}</p>

          {order.status === "pending_payment" && !expired && (
            <>
              <p className="rounded-2xl bg-sesame/60 p-3 text-sm font-medium">
                Tes places sont gardées {PENDING_MINUTES} minutes. Sans paiement, la commande expire.
              </p>
              {stripeOn ? (
                <form action={startCheckout}>
                  <input type="hidden" name="id" value={order.id} />
                  <Button className="w-full">Payer {formatPrice(order.total_cents)}</Button>
                  <p className="mt-2 text-center text-xs text-nori/50">Paiement sécurisé par Stripe. Carte, Apple Pay ou Google Pay.</p>
                </form>
              ) : fakePayEnabled ? (
                <form action={fakePay}>
                  <input type="hidden" name="id" value={order.id} />
                  <Button className="w-full">Simuler le paiement (mode test)</Button>
                  <p className="mt-2 text-center text-xs text-nori/50">Aucun argent n’est débité.</p>
                </form>
              ) : (
                <Button disabled className="w-full">Payer (bientôt disponible)</Button>
              )}
            </>
          )}

          {(expired || order.status === "payment_failed") && (
            <>
              <p className="rounded-2xl bg-umeboshi/10 p-3 text-sm font-medium text-umeboshi-dark">
                {expired
                  ? "Cette commande a expiré faute de paiement."
                  : "Le paiement n’a pas abouti, ou il est arrivé après l’expiration de la commande. S’il a été débité, il est remboursé automatiquement."}{" "}
                Aucun code n’a été émis.
              </p>
              <ButtonLink href="/" variant="dark" className="w-full">Refaire une commande</ButtonLink>
            </>
          )}
        </div>
      )}
    </main>
  );
}
