"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireVendor } from "@/lib/vendor";
import { ALLERGEN_LABELS } from "@/lib/allergens";

const back = (path: string, kind: "error" | "ok", msg: string) =>
  redirect(`${path}?${kind}=${encodeURIComponent(msg)}`);

export async function saveDish(formData: FormData) {
  const { supabase } = await requireVendor();

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priceEuros = parseFloat(String(formData.get("price") ?? "").replace(",", "."));
  // On ne garde que les allergènes connus (les 14 réglementaires)
  const allergens = formData.getAll("allergens").map(String).filter((a) => a in ALLERGEN_LABELS);
  const isActive = formData.get("is_active") === "on";

  const formPath = id ? `/vendeur/menu/${id}` : "/vendeur/menu/nouveau";
  if (!name) back(formPath, "error", "Le nom du plat est obligatoire.");
  if (!Number.isFinite(priceEuros) || priceEuros < 0) back(formPath, "error", "Le prix n’est pas valide.");

  const row = {
    name,
    description,
    base_price_cents: Math.round(priceEuros * 100),
    allergens,
    is_active: isActive,
  };

  const { error } = id
    ? await supabase.from("dishes").update(row).eq("id", id)
    : await supabase.from("dishes").insert(row);

  if (error) back(formPath, "error", error.message);

  revalidatePath("/", "layout");
  back("/vendeur/menu", "ok", id ? "Plat modifié." : "Plat ajouté au menu.");
}

export async function toggleDish(formData: FormData) {
  const { supabase } = await requireVendor();
  const id = String(formData.get("id"));
  const active = formData.get("active") === "true";

  const { error } = await supabase.from("dishes").update({ is_active: active }).eq("id", id);
  if (error) back("/vendeur/menu", "error", error.message);

  revalidatePath("/", "layout");
  back("/vendeur/menu", "ok", active ? "Plat visible par les clients." : "Plat masqué du menu.");
}

export async function deleteDish(formData: FormData) {
  const { supabase } = await requireVendor();
  const id = String(formData.get("id"));

  const { error } = await supabase.from("dishes").delete().eq("id", id);
  if (error) {
    back(
      "/vendeur/menu",
      "error",
      error.code === "23503"
        ? "Ce plat a déjà été commandé : masque-le plutôt que de le supprimer."
        : error.message,
    );
  }

  revalidatePath("/", "layout");
  back("/vendeur/menu", "ok", "Plat supprimé.");
}
