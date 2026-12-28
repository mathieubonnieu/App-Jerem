import Link from "next/link";
import { formatDay, formatDayShort, hhmm } from "@/lib/dates";
import { formatPrice } from "@/lib/allergens";
import { Button, ButtonLink } from "@/components/ui/Button";
import Notice from "@/components/ui/Notice";
import { markPickedUp } from "./actions";

export type OrderRow = {
  id: string;
  status: string;
  pickup_name: string | null;
  pickup_code: string;
  total_cents: number;
  slots: { start_time: string };
  profiles: { first_name: string; last_name: string } | null;
  order_items: { dish_name: string; quantity: number; order_item_options: { option_name: string }[] }[];
};
export type DayRow = { id: string; service_date: string };

export default function OrdersView({
  days,
  selected,
  orders,
  today,
  showPast,
  error,
  ok,
}: {
  days: DayRow[];
  selected: DayRow | undefined;
  orders: OrderRow[];
  today: string;
  showPast: boolean;
  error?: string;
  ok?: string;
}) {
  const meals = (o: OrderRow) => o.order_items.reduce((s, it) => s + it.quantity, 0);
  const total = orders.reduce((s, o) => s + meals(o), 0);
  const done = orders.filter((o) => o.status === "picked_up").reduce((s, o) => s + meals(o), 0);

  // Regroupement par créneau
  const bySlot = new Map<string, OrderRow[]>();
  for (const o of orders) {
    const k = hhmm(o.slots.start_time);
    bySlot.set(k, [...(bySlot.get(k) ?? []), o]);
  }

  return (
    <div>
      <Notice error={error} ok={ok} />
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold">Commandes</h1>
        <ButtonLink href="/vendor/scan" size="sm">Scanner</ButtonLink>
      </div>

      <div className="mb-4 flex justify-end">
        <Link
          href={showPast ? "/vendor/orders" : "/vendor/orders?past=1"}
          className="text-sm font-semibold text-umeboshi hover:underline"
        >
          {showPast ? "← Revenir aux jours à venir" : "Voir les jours passés"}
        </Link>
      </div>

      {days.length === 0 ? (
        <p className="rounded-3xl border-2 border-dashed border-nori/15 p-6 text-center text-nori/60">
          {showPast ? (
            "Aucun jour passé."
          ) : (
            <>Aucun jour de service à venir. Crée-en un dans « Jours &amp; créneaux ».</>
          )}
        </p>
      ) : (
        <>
          <nav className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1 pt-3" aria-label="Choisir un jour">
            {days.map((d) => {
              const active = d.id === selected?.id;
              return (
                <Link
                  key={d.id}
                  href={`/vendor/orders?date=${d.service_date}`}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ring-2 transition-colors ${
                    active ? "bg-nori text-white ring-nori" : "bg-white ring-nori/10 hover:ring-nori/40"
                  }`}
                >
                  {d.service_date === today ? "Aujourd’hui" : formatDayShort(d.service_date)}
                </Link>
              );
            })}
          </nav>

          {selected && (
            <p className="mb-1 font-display text-xl font-bold first-letter:uppercase">{formatDay(selected.service_date)}</p>
          )}
          <p className="mb-5 text-nori/70">
            {total === 0 ? "Aucune commande payée pour ce jour." : `${done} repas remis sur ${total} à servir.`}
          </p>
          {total > 0 && (
            <div className="mb-6 h-3 overflow-hidden rounded-full bg-nori/10">
              <div className="h-full rounded-full bg-edamame" style={{ width: `${Math.round((done / total) * 100)}%` }} />
            </div>
          )}

          {[...bySlot.entries()].map(([time, list]) => (
            <section key={time} className="mb-6">
              <h2 className="mb-2 font-display text-xl font-extrabold">
                {time}
                <span className="ml-2 text-sm font-normal text-nori/50">
                  {list.reduce((s, o) => s + meals(o), 0)} repas
                </span>
              </h2>
              <ul className="space-y-2">
                {list.map((o) => {
                  const picked = o.status === "picked_up";
                  const missed = o.status === "not_picked_up";
                  const account = o.profiles ? `${o.profiles.first_name} ${o.profiles.last_name}`.trim() : "";
                  return (
                    <li key={o.id} className={`rounded-3xl bg-white p-4 ring-1 ring-nori/10 ${picked || missed ? "opacity-70" : ""}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-display text-xl font-bold leading-tight">{o.pickup_name || account || "Client"}</p>
                          {account && o.pickup_name && account !== o.pickup_name && (
                            <p className="text-xs text-nori/50">Compte : {account}</p>
                          )}
                        </div>
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-0.5 text-xs font-bold ${
                            picked ? "bg-nori/10 text-nori/70" : missed ? "bg-umeboshi/10 text-umeboshi-dark" : "bg-edamame text-nori"
                          }`}
                        >
                          {picked ? "Remise" : missed ? "Non retirée" : "À remettre"}
                        </span>
                      </div>

                      <ul className="mt-2 space-y-0.5">
                        {o.order_items.map((it, i) => (
                          <li key={i} className="text-sm">
                            <span className="font-semibold">{it.quantity} × {it.dish_name}</span>
                            {it.order_item_options.length > 0 && (
                              <span className="text-nori/60"> · {it.order_item_options.map((x) => x.option_name).join(", ")}</span>
                            )}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <p className="text-sm text-nori/60">
                          Code <span className="font-display font-bold tracking-widest text-nori">{o.pickup_code}</span> · {formatPrice(o.total_cents)}
                        </p>
                        {o.status === "paid" && (
                          <form action={markPickedUp}>
                            <input type="hidden" name="code" value={o.pickup_code} />
                            <input type="hidden" name="date" value={selected?.service_date ?? ""} />
                            <Button variant="outline" size="sm">Marquer remise</Button>
                          </form>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
