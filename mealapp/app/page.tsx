import InstallBanner from "@/components/InstallBanner";
import BowlArt from "@/components/BowlArt";
import { ButtonLink } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/server";
import { ALLERGEN_LABELS, formatPrice } from "@/lib/allergens";
import { todayParis, formatDay, hhmm } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const today = todayParis();

  const [{ data: dishes, error }, { data: nextDays }] = await Promise.all([
    supabase
      .from("dishes")
      .select("id, name, description, base_price_cents, allergens, photo_url")
      .eq("is_active", true)
      .order("sort_order"),
    supabase
      .from("day_availability")
      .select("service_day_id, service_date, remaining")
      .eq("is_open", true)
      .gte("service_date", today)
      .order("service_date")
      .limit(1),
  ]);

  const next = nextDays?.[0];
  let first = "";
  let last = "";
  if (next) {
    const { data: slots } = await supabase
      .from("slots")
      .select("start_time")
      .eq("service_day_id", next.service_day_id)
      .order("start_time");
    if (slots?.length) {
      first = hhmm(slots[0].start_time);
      last = hhmm(slots[slots.length - 1].start_time);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-16 pt-8">
      <InstallBanner />

      <section>
        <h1 className="text-5xl font-extrabold leading-[0.95] sm:text-6xl">
          Ton bowl,
          <br />
          sans la file.
        </h1>
        <p className="mt-4 max-w-md text-lg text-nori/70">
          Commande avant la veille 21 h, choisis ton créneau et montre ton code au retrait.
        </p>
      </section>

      {/* Billet du prochain service */}
      <section className="mt-8 overflow-hidden rounded-3xl bg-nori text-white">
        <div className="checker h-2" aria-hidden />
        <div className="p-5">
          {next ? (
            <>
              <p className="text-sm text-white/60">Prochain retrait</p>
              <p className="font-display text-3xl font-extrabold leading-tight first-letter:uppercase">
                {formatDay(next.service_date)}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {first && (
                  <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-medium">
                    de {first} à {last}
                  </span>
                )}
                <span className="rounded-full bg-edamame px-3 py-1 text-sm font-bold text-nori">
                  {next.remaining > 0 ? `${next.remaining} repas restants` : "Complet"}
                </span>
              </div>
            </>
          ) : (
            <>
              <p className="font-display text-2xl font-extrabold">Pas de service prévu pour l’instant</p>
              <p className="mt-1 text-white/70">Les prochains jours de retrait apparaîtront ici.</p>
            </>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-extrabold">Au menu</h2>

        {error && (
          <p className="rounded-2xl bg-umeboshi/10 p-4 text-sm text-umeboshi-dark">
            Le menu ne s’est pas chargé : {error.message}
          </p>
        )}

        {dishes?.length === 0 && (
          <p className="rounded-3xl border-2 border-dashed border-nori/15 p-6 text-center text-nori/60">
            Le menu est en préparation. Reviens bientôt !
          </p>
        )}

        <ul className="space-y-4">
          {dishes?.map((dish) => (
            <li key={dish.id} className="rounded-3xl bg-white p-4 shadow-[0_1px_0_0_rgb(15_42_31/0.08)] ring-1 ring-nori/10">
              <div className="flex gap-4">
                {dish.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={dish.photo_url} alt="" className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
                ) : (
                  <BowlArt seed={dish.id} className="h-24 w-24 shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xl font-bold leading-tight">{dish.name}</h3>
                    <span className="rounded-full bg-edamame px-3 py-1 text-sm font-bold">
                      {formatPrice(dish.base_price_cents)}
                    </span>
                  </div>

                  {/* Bouton « i » : composition + allergènes */}
                  <details className="group mt-2">
                    <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-full text-sm text-nori/70 hover:text-nori focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-umeboshi/30">
                      <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-nori/30 font-display text-xs font-bold transition-colors group-open:border-nori group-open:bg-nori group-open:text-white">
                        i
                      </span>
                      Composition et allergènes
                    </summary>
                    <p className="mt-2 text-sm text-nori/80">{dish.description}</p>
                    {dish.allergens.length > 0 ? (
                      <p className="mt-2 flex flex-wrap items-center gap-1.5 text-sm">
                        <span className="font-semibold">Contient :</span>
                        {dish.allergens.map((a: string) => (
                          <span key={a} className="rounded-full bg-sesame px-2.5 py-0.5 text-xs font-bold">
                            {ALLERGEN_LABELS[a] ?? a}
                          </span>
                        ))}
                      </p>
                    ) : (
                      <p className="mt-2 text-sm text-nori/60">Aucun allergène déclaré.</p>
                    )}
                  </details>
                </div>
              </div>

              <ButtonLink href={`/order/${dish.id}`} className="mt-4 w-full">
                Commander
              </ButtonLink>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
