import InstallBanner from "@/components/InstallBanner";
import { createClient } from "@/lib/supabase/server";
import { ALLERGEN_LABELS, formatPrice } from "@/lib/allergens";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: dishes, error } = await supabase
    .from("dishes")
    .select("id, name, description, base_price_cents, allergens, photo_url")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-6">
      <InstallBanner />
      <h1 className="mb-4 text-2xl font-bold">Menu du jour</h1>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          Impossible de charger le menu : {error.message}
        </p>
      )}

      {dishes?.length === 0 && <p className="text-neutral-500">Aucun plat disponible pour le moment.</p>}

      <ul className="space-y-4">
        {dishes?.map((dish) => (
          <li key={dish.id} className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold">{dish.name}</h2>
              <span className="whitespace-nowrap font-bold text-orange-700">
                {formatPrice(dish.base_price_cents)}
              </span>
            </div>

            {/* Bouton « i » : composition + allergènes */}
            <details className="group mt-2">
              <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-sm text-neutral-600">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-400 text-xs font-bold">
                  i
                </span>
                Composition et allergènes
              </summary>
              <p className="mt-2 text-sm text-neutral-700">{dish.description}</p>
              {dish.allergens.length > 0 && (
                <p className="mt-2 text-sm">
                  <span className="font-semibold">Allergènes : </span>
                  {dish.allergens.map((a: string) => (
                    <span key={a} className="mr-1 inline-block rounded-md bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">
                      {ALLERGEN_LABELS[a] ?? a}
                    </span>
                  ))}
                </p>
              )}
            </details>

            <button disabled className="mt-4 w-full rounded-xl bg-neutral-200 py-3 font-semibold text-neutral-500">
              Commander (bientôt)
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
