import { ALLERGEN_LABELS } from "@/lib/allergens";
import { inputClass } from "@/lib/vendor";
import { Button, ButtonLink } from "@/components/ui/Button";
import { saveDish } from "./actions";

type Dish = {
  id: string;
  name: string;
  description: string;
  base_price_cents: number;
  allergens: string[];
  is_active: boolean;
};

export default function DishForm({ dish }: { dish?: Dish }) {
  return (
    <form action={saveDish} className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-4">
      {dish && <input type="hidden" name="id" value={dish.id} />}

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-neutral-700">Nom du plat</span>
        <input name="name" required defaultValue={dish?.name} placeholder="Bowl poulet teriyaki" className={inputClass} />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-neutral-700">Prix (€)</span>
        <input
          name="price"
          inputMode="decimal"
          required
          defaultValue={dish ? (dish.base_price_cents / 100).toFixed(2).replace(".", ",") : ""}
          placeholder="6,90"
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-neutral-700">Composition (affichée dans le « i »)</span>
        <textarea name="description" rows={3} defaultValue={dish?.description} className={inputClass} />
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-neutral-700">Allergènes présents</legend>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(ALLERGEN_LABELS).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm has-[:checked]:border-amber-400 has-[:checked]:bg-amber-50">
              <input type="checkbox" name="allergens" value={key} defaultChecked={dish?.allergens.includes(key)} className="h-4 w-4 accent-orange-600" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={dish ? dish.is_active : true} className="h-4 w-4 accent-orange-600" />
        Visible dans le menu des clients
      </label>

      <div className="flex gap-2">
        <Button className="flex-1">{dish ? "Enregistrer" : "Ajouter le plat"}</Button>
        <ButtonLink href="/vendeur/menu" variant="ghost">Annuler</ButtonLink>
      </div>
    </form>
  );
}
