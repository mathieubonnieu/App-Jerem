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

export { todayParis, formatDay, formatCutoff } from "@/lib/dates";

export const inputClass =
  "w-full rounded-xl border border-nori/20 bg-white px-4 py-3 text-base outline-none transition-shadow placeholder:text-nori/40 focus:border-umeboshi focus:ring-4 focus:ring-umeboshi/15";
