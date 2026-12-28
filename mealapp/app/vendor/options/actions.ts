"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireVendor } from "@/lib/vendor";
import { ALLERGEN_LABELS } from "@/lib/allergens";
import { KIND_INFO } from "@/lib/option-kinds";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const back = (path: string, kind: "error" | "ok", msg: string) =>
  redirect(`${path}?${kind}=${encodeURIComponent(msg)}`);

export async function saveOption(formData: FormData) {
  const { supabase } = await requireVendor();

  const id = String(formData.get("id") ?? "");
  const kind = String(formData.get("kind") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const price = parseFloat(String(formData.get("price") ?? "0").replace(",", ".") || "0");
  const dishRaw = String(formData.get("dish_id") ?? "");
  const multRaw = parseFloat(String(formData.get("portion") ?? "1").replace(",", ".") || "1");
  const allergens = formData.getAll("allergens").map(String).filter((a) => a in ALLERGEN_LABELS);
  const isActive = formData.get("is_active") === "on";

  const formPath = id ? `/vendor/options/${id}` : "/vendor/options/new";

  if (!(kind in KIND_INFO)) back(formPath, "error", "Choisis une catégorie.");
  if (!name) back(formPath, "error", "Le nom est obligatoire.");
  if (!Number.isFinite(price) || price < 0) back(formPath, "error", "Le prix n’est pas valide.");
  if (dishRaw && !UUID.test(dishRaw)) back(formPath, "error", "Plat invalide.");
  // Le coefficient de portion ne sert qu'aux tailles (pour le calcul des courses)
  const portion = kind === "size" ? (Number.isFinite(multRaw) ? multRaw : 1) : 1;
  if (portion <= 0 || portion > 5) back(formPath, "error", "Le coefficient de portion doit être entre 0,1 et 5.");

  const row = {
    kind,
    name,
    price_delta_cents: Math.round(price * 100),
    portion_multiplier: portion,
    dish_id: dishRaw || null,
    allergens,
    is_active: isActive,
  };

  const { error } = id
    ? await supabase.from("options").update(row).eq("id", id)
    : await supabase.from("options").insert(row);

  if (error) back(formPath, "error", error.message);

  revalidatePath("/", "layout");
  back("/vendor/options", "ok", id ? "Option modifiée." : "Option ajoutée.");
}

export async function toggleOption(formData: FormData) {
  const { supabase } = await requireVendor();
  const id = String(formData.get("id"));
  const active = formData.get("active") === "true";

  const { error } = await supabase.from("options").update({ is_active: active }).eq("id", id);
  if (error) back("/vendor/options", "error", error.message);

  revalidatePath("/", "layout");
  back("/vendor/options", "ok", active ? "Option visible par les clients." : "Option masquée.");
}

export async function deleteOption(formData: FormData) {
  const { supabase } = await requireVendor();
  const id = String(formData.get("id"));

  // Les anciennes commandes gardent le nom et le prix copiés : la suppression est sans risque.
  const { error } = await supabase.from("options").delete().eq("id", id);
  if (error) back("/vendor/options", "error", error.message);

  revalidatePath("/", "layout");
  back("/vendor/options", "ok", "Option supprimée.");
}
