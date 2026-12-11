"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireVendor } from "@/lib/vendor";

const back = (kind: "error" | "ok", msg: string) =>
  redirect(`/vendeur/jours?${kind}=${encodeURIComponent(msg)}`);

export async function createDay(formData: FormData) {
  const { supabase } = await requireVendor();

  const date = String(formData.get("date") ?? "");
  const start = String(formData.get("start") ?? "");
  const end = String(formData.get("end") ?? "");
  const maxMeals = parseInt(String(formData.get("max_meals") ?? ""), 10);
  const capacity = parseInt(String(formData.get("capacity") ?? ""), 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) back("error", "Choisis une date.");
  if (!start || !end || end < start) back("error", "L’heure de fin doit être après l’heure de début.");
  if (!(maxMeals >= 0) || !(capacity >= 0)) back("error", "Les quantités doivent être des nombres positifs.");

  const { error } = await supabase.rpc("create_service_day", {
    p_date: date,
    p_max_meals: maxMeals,
    p_start: start,
    p_end: end,
    p_capacity: capacity,
  });

  if (error) back("error", error.code === "23505" ? "Ce jour existe déjà." : error.message);

  revalidatePath("/vendeur", "layout");
  back("ok", "Jour de service créé avec ses créneaux.");
}

export async function toggleDay(formData: FormData) {
  const { supabase } = await requireVendor();
  const id = String(formData.get("id"));
  const open = formData.get("open") === "true";

  const { error } = await supabase.from("service_days").update({ is_open: open }).eq("id", id);
  if (error) back("error", error.message);

  revalidatePath("/vendeur", "layout");
  back("ok", open ? "Jour rouvert." : "Jour fermé : plus personne ne peut commander.");
}

export async function deleteDay(formData: FormData) {
  const { supabase } = await requireVendor();
  const id = String(formData.get("id"));

  const { error } = await supabase.from("service_days").delete().eq("id", id);
  if (error) {
    back(
      "error",
      error.code === "23503"
        ? "Ce jour a déjà des commandes : ferme-le plutôt que de le supprimer."
        : error.message,
    );
  }

  revalidatePath("/vendeur", "layout");
  back("ok", "Jour supprimé.");
}
