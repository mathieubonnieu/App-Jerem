import { requireVendor } from "@/lib/vendor";
import { ALLERGEN_LABELS, formatPrice } from "@/lib/allergens";
import { KIND_INFO, KIND_ORDER } from "@/lib/option-kinds";
import { Button, ButtonLink } from "@/components/ui/Button";
import ConfirmButton from "@/components/ui/ConfirmButton";
import Notice from "@/components/ui/Notice";
import { toggleOption, deleteOption } from "./actions";

export const dynamic = "force-dynamic";

type Opt = {
  id: string;
  kind: string;
  name: string;
  price_delta_cents: number;
  dish_id: string | null;
  allergens: string[];
  is_active: boolean;
};

export default async function OptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { error, ok } = await searchParams;
  const { supabase } = await requireVendor();

  const [{ data: options }, { data: dishes }] = await Promise.all([
    supabase
      .from("options")
      .select("id, kind, name, price_delta_cents, dish_id, allergens, is_active")
      .order("sort_order")
      .order("price_delta_cents")
      .order("name"),
    supabase.from("dishes").select("id, name"),
  ]);

  const dishName = new Map((dishes ?? []).map((d) => [d.id, d.name]));
  const list = (options ?? []) as Opt[];

  return (
    <div>
      <Notice error={error} ok={ok} />
      <div className="mb-2 flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold">Options</h1>
        <ButtonLink href="/vendor/options/new" size="sm">+ Nouvelle option</ButtonLink>
      </div>
      <p className="mb-6 text-nori/70">
        Tailles, sauces, suppléments, boissons et desserts proposés pendant la commande. Une catégorie sans option
        n’apparaît pas chez le client.
      </p>

      {list.length === 0 && (
        <p className="rounded-3xl border-2 border-dashed border-nori/15 p-6 text-center text-nori/60">
          Aucune option pour le moment.
        </p>
      )}

      {KIND_ORDER.map((kind) => {
        const rows = list.filter((o) => o.kind === kind);
        return (
          <section key={kind} className="mb-8">
            <h2 className="mb-2 font-display text-xl font-extrabold">
              {KIND_INFO[kind].plural}
              <span className="ml-2 text-sm font-normal text-nori/50">{rows.length}</span>
            </h2>
            {rows.length === 0 && (
              <p className="rounded-2xl bg-nori/5 p-3 text-sm text-nori/60">
                Aucune. Les clients ne verront pas cette catégorie.
              </p>
            )}
            <ul className="space-y-2">
              {rows.map((o) => (
                <li
                  key={o.id}
                  className={`rounded-3xl bg-white p-4 ${o.is_active ? "ring-1 ring-nori/10" : "border-2 border-dashed border-nori/20 opacity-70"}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{o.name}</p>
                      <p className="text-sm text-nori/60">
                        {o.dish_id ? `Seulement : ${dishName.get(o.dish_id) ?? "plat supprimé"}` : "Tous les plats"}
                        {!o.is_active && " · masquée"}
                      </p>
                    </div>
                    <span className="whitespace-nowrap rounded-full bg-edamame px-3 py-0.5 text-sm font-bold">
                      {o.price_delta_cents === 0 ? "inclus" : `+ ${formatPrice(o.price_delta_cents)}`}
                    </span>
                  </div>

                  {o.allergens.length > 0 && (
                    <p className="mt-2 flex flex-wrap gap-1">
                      {o.allergens.map((a) => (
                        <span key={a} className="rounded-full bg-sesame px-2.5 py-0.5 text-xs font-bold">
                          {ALLERGEN_LABELS[a] ?? a}
                        </span>
                      ))}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    <ButtonLink href={`/vendor/options/${o.id}`} variant="outline" size="sm">Modifier</ButtonLink>
                    <form action={toggleOption}>
                      <input type="hidden" name="id" value={o.id} />
                      <input type="hidden" name="active" value={String(!o.is_active)} />
                      <Button variant="ghost" size="sm">{o.is_active ? "Masquer" : "Afficher"}</Button>
                    </form>
                    <form action={deleteOption}>
                      <input type="hidden" name="id" value={o.id} />
                      <ConfirmButton variant="ghost" size="sm" message={`Supprimer « ${o.name} » ?`}>Supprimer</ConfirmButton>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
