import { requireVendor, todayParis, formatDay, formatCutoff, inputClass } from "@/lib/vendor";
import { Button } from "@/components/ui/Button";
import ConfirmButton from "@/components/ui/ConfirmButton";
import Notice from "@/components/ui/Notice";
import { createDay, toggleDay, deleteDay } from "./actions";

export const dynamic = "force-dynamic";

export default async function DaysPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { error, ok } = await searchParams;
  const { supabase } = await requireVendor();
  const today = todayParis();

  const { data: days } = await supabase
    .from("day_availability")
    .select("service_day_id, service_date, is_open, max_meals, cutoff_at, reserved")
    .gte("service_date", today)
    .order("service_date");

  const ids = days?.map((d) => d.service_day_id) ?? [];
  const { data: slots } = ids.length
    ? await supabase.from("slots").select("service_day_id, start_time, capacity").in("service_day_id", ids)
    : { data: [] };

  // Résumé des créneaux de chaque jour (ex. « 12 créneaux, 11:45 → 14:30 »)
  const summary = new Map<string, { count: number; first: string; last: string; capacity: number }>();
  for (const s of slots ?? []) {
    const t = String(s.start_time).slice(0, 5);
    const cur = summary.get(s.service_day_id);
    if (!cur) summary.set(s.service_day_id, { count: 1, first: t, last: t, capacity: s.capacity });
    else {
      cur.count++;
      if (t < cur.first) cur.first = t;
      if (t > cur.last) cur.last = t;
    }
  }

  return (
    <div className="space-y-8">
      <Notice error={error} ok={ok} />

      <section>
        <h1 className="mb-3 text-xl font-bold">Ouvrir un jour de service</h1>
        <form action={createDay} className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-4">
          <Field label="Date de retrait">
            <input type="date" name="date" min={today} required className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Premier créneau">
              <input type="time" name="start" defaultValue="11:45" required className={inputClass} />
            </Field>
            <Field label="Dernier créneau">
              <input type="time" name="end" defaultValue="13:30" required className={inputClass} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Repas max. par créneau">
              <input type="number" name="capacity" min={0} defaultValue={8} required className={inputClass} />
            </Field>
            <Field label="Repas max. dans la journée">
              <input type="number" name="max_meals" min={0} defaultValue={40} required className={inputClass} />
            </Field>
          </div>
          <p className="text-sm text-neutral-500">
            Créneaux de 15 minutes. Les commandes ferment automatiquement la veille à 21 h.
          </p>
          <Button className="w-full">Créer le jour</Button>
        </form>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Jours à venir</h2>
        {days?.length === 0 && <p className="text-neutral-500">Aucun jour de service pour le moment.</p>}
        <ul className="space-y-3">
          {days?.map((d) => {
            const s = summary.get(d.service_day_id);
            return (
              <li key={d.service_day_id} className="rounded-2xl border border-neutral-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold first-letter:uppercase">{formatDay(d.service_date)}</p>
                    <p className="text-sm text-neutral-500">
                      {s ? `${s.count} créneaux de ${s.first} à ${s.last} · ${s.capacity} repas max. chacun` : "Aucun créneau"}
                    </p>
                    <p className="text-sm text-neutral-500">
                      {d.reserved} / {d.max_meals} repas réservés · clôture {formatCutoff(d.cutoff_at)}
                    </p>
                  </div>
                  <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${d.is_open ? "bg-green-100 text-green-800" : "bg-neutral-200 text-neutral-600"}`}>
                    {d.is_open ? "Ouvert" : "Fermé"}
                  </span>
                </div>

                <div className="mt-3 flex gap-2">
                  <form action={toggleDay}>
                    <input type="hidden" name="id" value={d.service_day_id} />
                    <input type="hidden" name="open" value={String(!d.is_open)} />
                    <Button variant="outline" size="sm">{d.is_open ? "Fermer" : "Rouvrir"}</Button>
                  </form>
                  <form action={deleteDay}>
                    <input type="hidden" name="id" value={d.service_day_id} />
                    <ConfirmButton variant="ghost" size="sm" message="Supprimer ce jour et ses créneaux ?">
                      Supprimer
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-neutral-700">{label}</span>
      {children}
    </label>
  );
}
