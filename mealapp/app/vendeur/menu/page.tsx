import { requireVendor } from "@/lib/vendor";
import { ALLERGEN_LABELS, formatPrice } from "@/lib/allergens";
import { Button, ButtonLink } from "@/components/ui/Button";
import ConfirmButton from "@/components/ui/ConfirmButton";
import Notice from "@/components/ui/Notice";
import { toggleDish, deleteDish } from "./actions";

export const dynamic = "force-dynamic";

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { error, ok } = await searchParams;
  const { supabase } = await requireVendor();

  const { data: dishes } = await supabase
    .from("dishes")
    .select("id, name, description, base_price_cents, allergens, is_active")
    .order("sort_order")
    .order("name");

  return (
    <div>
      <Notice error={error} ok={ok} />
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Menu</h1>
        <ButtonLink href="/vendeur/menu/nouveau" size="sm">+ Nouveau plat</ButtonLink>
      </div>

      {dishes?.length === 0 && <p className="text-neutral-500">Aucun plat pour le moment.</p>}

      <ul className="space-y-3">
        {dishes?.map((d) => (
          <li key={d.id} className={`rounded-2xl border bg-white p-4 ${d.is_active ? "border-neutral-200" : "border-dashed border-neutral-300 opacity-70"}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{d.name}</p>
                <p className="mt-0.5 text-sm text-neutral-500">{d.description || "Pas de composition renseignée"}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-orange-700">{formatPrice(d.base_price_cents)}</p>
                <span className={`text-xs font-semibold ${d.is_active ? "text-green-700" : "text-neutral-500"}`}>
                  {d.is_active ? "Visible" : "Masqué"}
                </span>
              </div>
            </div>

            {d.allergens.length > 0 && (
              <p className="mt-2 flex flex-wrap gap-1">
                {d.allergens.map((a: string) => (
                  <span key={a} className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                    {ALLERGEN_LABELS[a] ?? a}
                  </span>
                ))}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              <ButtonLink href={`/vendeur/menu/${d.id}`} variant="outline" size="sm">Modifier</ButtonLink>
              <form action={toggleDish}>
                <input type="hidden" name="id" value={d.id} />
                <input type="hidden" name="active" value={String(!d.is_active)} />
                <Button variant="ghost" size="sm">{d.is_active ? "Masquer" : "Afficher"}</Button>
              </form>
              <form action={deleteDish}>
                <input type="hidden" name="id" value={d.id} />
                <ConfirmButton variant="ghost" size="sm" message={`Supprimer « ${d.name} » ?`}>Supprimer</ConfirmButton>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
