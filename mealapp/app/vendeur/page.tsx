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
    <div className="space-y-8">
      <div className="grid grid-cols-3 gap-3">
        <Stat value={activeDishes ?? 0} label="plats au menu" tone="bg-edamame" />
        <Stat value={days?.length ?? 0} label="jours à venir" tone="bg-white" />
        <Stat value={paidOrders ?? 0} label="commandes à servir" tone="bg-white" />
      </div>

      {!(hasDish && hasDay) && (
        <section className="rounded-3xl bg-sesame p-5">
          <h2 className="text-xl font-extrabold">Pour ouvrir ton premier service</h2>
          <ul className="mt-3 space-y-2 font-medium">
            <li>
              {hasDish ? "✅" : "⬜"}{" "}
              <Link href="/vendeur/menu" className="underline underline-offset-2">Ajoute au moins un plat au menu</Link>
            </li>
            <li>
              {hasDay ? "✅" : "⬜"}{" "}
              <Link href="/vendeur/jours" className="underline underline-offset-2">Ouvre un jour de service et ses créneaux</Link>
            </li>
          </ul>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-2xl font-extrabold">Prochains services</h2>
          <Link href="/vendeur/jours" className="text-sm font-semibold text-umeboshi hover:underline">
            Gérer les jours
          </Link>
        </div>
        {!hasDay && (
          <p className="rounded-3xl border-2 border-dashed border-nori/15 p-6 text-center text-nori/60">
            Aucun jour de service prévu. Crée le premier dans « Jours & créneaux ».
          </p>
        )}
        <ul className="space-y-3">
          {days?.map((d) => {
            const pct = d.max_meals > 0 ? Math.min(100, Math.round((d.reserved / d.max_meals) * 100)) : 0;
            return (
              <li key={d.service_day_id} className="rounded-3xl bg-white p-4 ring-1 ring-nori/10">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-lg font-bold first-letter:uppercase">{formatDay(d.service_date)}</span>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${d.is_open ? "bg-edamame text-nori" : "bg-nori/10 text-nori/60"}`}>
                    {d.is_open ? "Ouvert" : "Fermé"}
                  </span>
                </div>
                <div className="mt-3 h-3 overflow-hidden rounded-full bg-nori/10">
                  <div className="h-full rounded-full bg-umeboshi" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1.5 text-sm text-nori/60">
                  {d.reserved} sur {d.max_meals} repas réservés
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Stat({ value, label, tone }: { value: number; label: string; tone: string }) {
  return (
    <div className={`rounded-3xl p-4 ring-1 ring-nori/10 ${tone}`}>
      <p className="font-display text-4xl font-extrabold leading-none">{value}</p>
      <p className="mt-1 text-sm text-nori/70">{label}</p>
    </div>
  );
}
