import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// À appeler en tête de chaque page et action vendeur.
// (Les protections réelles sont aussi dans la base : RLS + is_vendor().)
export async function requireVendor() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login?next=/vendeur");

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, role")
    .eq("id", auth.user.id)
    .single();

  if (profile?.role !== "vendor") redirect("/");
  return { supabase, user: auth.user, profile };
}

// Date du jour à Paris au format AAAA-MM-JJ (évite les décalages de fuseau)
export function todayParis() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
}

export function formatDay(dateStr: string) {
  return new Date(dateStr + "T12:00:00Z").toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

export function formatCutoff(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  });
}

export const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";
