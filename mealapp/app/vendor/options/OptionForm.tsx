"use client";

import { useState } from "react";
import { ALLERGEN_LABELS } from "@/lib/allergens";
import { KIND_INFO, KIND_ORDER } from "@/lib/option-kinds";
import { inputClass } from "@/lib/ui";
import { Button, ButtonLink } from "@/components/ui/Button";
import { saveOption } from "./actions";

type Option = {
  id: string;
  kind: string;
  name: string;
  price_delta_cents: number;
  portion_multiplier: number;
  dish_id: string | null;
  allergens: string[];
  is_active: boolean;
};

export default function OptionForm({
  option,
  dishes,
}: {
  option?: Option;
  dishes: { id: string; name: string }[];
}) {
  const [kind, setKind] = useState(option?.kind ?? "drink");

  return (
    <form action={saveOption} className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-nori/10">
      {option && <input type="hidden" name="id" value={option.id} />}

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-nori/80">Catégorie</span>
        <select name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className={inputClass}>
          {KIND_ORDER.map((k) => (
            <option key={k} value={k}>{KIND_INFO[k].label}</option>
          ))}
        </select>
        <span className="mt-1 block text-sm text-nori/60">{KIND_INFO[kind]?.help}</span>
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-nori/80">Nom</span>
        <input name="name" required defaultValue={option?.name} placeholder="Thé glacé maison" className={inputClass} />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-nori/80">Prix ajouté (€)</span>
        <input
          name="price"
          inputMode="decimal"
          defaultValue={option ? (option.price_delta_cents / 100).toFixed(2).replace(".", ",") : "0"}
          placeholder="0"
          className={inputClass}
        />
        <span className="mt-1 block text-sm text-nori/60">0 = inclus dans le prix du plat.</span>
      </label>

      {kind === "size" && (
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-nori/80">Coefficient de portion</span>
          <input
            name="portion"
            inputMode="decimal"
            defaultValue={option ? String(option.portion_multiplier).replace(".", ",") : "1"}
            className={inputClass}
          />
          <span className="mt-1 block text-sm text-nori/60">
            Sert au calcul des courses : classique = 1, XL = 1,5 (une XL compte pour une portion et demie).
          </span>
        </label>
      )}

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-nori/80">Proposée avec</span>
        <select name="dish_id" defaultValue={option?.dish_id ?? ""} className={inputClass}>
          <option value="">Tous les plats</option>
          {dishes.map((d) => (
            <option key={d.id} value={d.id}>Seulement : {d.name}</option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-nori/80">Allergènes présents</legend>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(ALLERGEN_LABELS).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 rounded-xl border border-nori/10 px-3 py-2 text-sm has-[:checked]:border-nori has-[:checked]:bg-sesame/40">
              <input type="checkbox" name="allergens" value={key} defaultChecked={option?.allergens.includes(key)} className="h-4 w-4 accent-umeboshi" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={option ? option.is_active : true} className="h-4 w-4 accent-umeboshi" />
        Visible par les clients
      </label>

      <div className="flex gap-2">
        <Button className="flex-1">{option ? "Enregistrer" : "Ajouter l’option"}</Button>
        <ButtonLink href="/vendor/options" variant="ghost">Annuler</ButtonLink>
      </div>
    </form>
  );
}
