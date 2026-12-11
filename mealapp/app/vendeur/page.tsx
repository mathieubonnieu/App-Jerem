import Link from "next/link";
import { requireVendor, todayParis, formatDay } from "@/lib/vendor";

export const dynamic = "force-dynamic";

export default async function VendorDashboard() {
  const { supabase } = await requireVendor();
  const today = todayParis();

  const [{ count: activeDishes }, { count: paidOrders }, { data: days }] = await Promise.all([
    supabase.from("dishes").select("*", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "paid"),
    supabase
      .from("day_availability")
      .select("service_day_id, service_date, is_open, max_meals, reserved, remaining")
      .gte("service_date", today)
      .order("service_date")
      .limit(5),
  ]);

  const hasDish = (activeDishes ?? 0) > 0;
  const hasDay = (days?.length ?? 0) > 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <Stat value={activeDishes ?? 0} label="plats actifs" />
        <Stat value={days?.length ?? 0} label="jours à venir" />
        <Stat value={paidOrders ?? 0} label="commandes payées" />
      </div>

      {!(hasDish && hasDay) && (
        <section className="rounded-2xl border border-orange-200 bg-orange-50 p-4">
          <h2 className="font-semibold text-orange-900">Pour ouvrir ton premier service</h2>
          <ul className="mt-2 space-y-1 text-sm text-orange-900">
            <li>{hasDish ? "✅" : "⬜"} <Link href="/vendeur/menu" className="underline">Ajouter au moins un plat au menu</Link></li>
            <li>{hasDay ? "✅" : "⬜"} <Link href="/vendeur/jours" className="underline">Ouvrir un jour de service avec ses créneaux</Link></li>
          </ul>
        </section>
      )}

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Prochains services</h2>
          <Link href="/vendeur/jours" className="text-sm font-medium text-orange-700 hover:underline">Gérer</Link>
        </div>
        {!hasDay && <p className="text-neutral-500">Aucun jour de service prévu.</p>}
        <ul className="space-y-2">
          {days?.map((d) => {
            const pct = d.max_meals > 0 ? Math.min(100, Math.round((d.reserved / d.max_meals) * 100)) : 0;
            return (
              <li key={d.service_day_id} className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium first-letter:uppercase">{formatDay(d.service_date)}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${d.is_open ? "bg-green-100 text-green-800" : "bg-neutral-200 text-neutral-600"}`}>
                    {d.is_open ? "Ouvert" : "Fermé"}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-100">
                  <div className="h-full rounded-full bg-orange-500" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-sm text-neutral-500">{d.reserved} / {d.max_meals} repas réservés</p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4">
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-sm text-neutral-500">{label}</p>
    </div>
  );
}
