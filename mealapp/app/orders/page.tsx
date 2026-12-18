import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ButtonLink } from "@/components/ui/Button";
import { formatPrice } from "@/lib/allergens";
import { formatDay, hhmm, todayParis } from "@/lib/dates";
import { isExpired, statusBadge } from "@/lib/orders";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  status: string;
  total_cents: number;
  created_at: string;
  pickup_code: string;
  service_days: { service_date: string };
  slots: { start_time: string };
  order_items: { dish_name: string; quantity: number }[];
};

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login?next=/orders");

  const { data } = await supabase
    .from("orders")
    .select("id, status, total_cents, created_at, pickup_code, service_days(service_date), slots(start_time), order_items(dish_name, quantity)")
    .order("created_at", { ascending: false });

  const rows = (data ?? []) as unknown as Row[];
  const today = todayParis();
  const upcoming = rows
    .filter((o) => o.service_days.service_date >= today && ["paid", "pending_payment"].includes(o.status) && !isExpired(o))
    .sort((a, b) =>
      (a.service_days.service_date + a.slots.start_time).localeCompare(b.service_days.service_date + b.slots.start_time),
    );
  const upcomingIds = new Set(upcoming.map((o) => o.id));
  const past = rows.filter((o) => !upcomingIds.has(o.id));

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-5 pb-16 pt-8">
      <h1 className="mb-6 text-3xl font-extrabold leading-tight">Mes commandes</h1>

      {rows.length === 0 && (
        <div className="rounded-3xl border-2 border-dashed border-nori/15 p-8 text-center">
          <p className="text-nori/60">Tu n’as pas encore commandé.</p>
          <ButtonLink href="/" className="mt-4">Voir le menu</ButtonLink>
        </div>
      )}

      {upcoming.length > 0 && <Section title="À venir" rows={upcoming} />}
      {past.length > 0 && <Section title="Passées" rows={past} muted />}
    </main>
  );
}

function Section({ title, rows, muted }: { title: string; rows: Row[]; muted?: boolean }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-extrabold">{title}</h2>
      <ul className="space-y-3">
        {rows.map((o) => {
          const badge = statusBadge(o);
          return (
            <li key={o.id}>
              <Link
                href={`/orders/${o.id}`}
                className={`block rounded-3xl bg-white p-4 ring-1 ring-nori/10 transition-all hover:-translate-y-0.5 hover:ring-nori/30 ${muted ? "opacity-80" : ""}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-bold first-letter:uppercase">
                      {formatDay(o.service_days.service_date)} · {hhmm(o.slots.start_time)}
                    </p>
                    <p className="text-sm text-nori/60">
                      {o.order_items.map((it) => `${it.quantity} × ${it.dish_name}`).join(", ")}
                    </p>
                  </div>
                  <span className={`whitespace-nowrap rounded-full px-3 py-0.5 text-xs font-bold ${badge.tone}`}>{badge.label}</span>
                </div>
                <p className="mt-2 text-sm font-semibold">{formatPrice(o.total_cents)}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
