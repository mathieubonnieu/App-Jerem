import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// À appeler en tête de chaque page et action vendeur.
// (Les protections réelles sont aussi dans la base : RLS + is_vendor().)
export async function requireVendor() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login?next=/vendor");

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, role")
    .eq("id", auth.user.id)
    .single();

  if (profile?.role !== "vendor") redirect("/");
  return { supabase, user: auth.user, profile };
}

export { todayParis, formatDay, formatCutoff } from "@/lib/dates";

export { inputClass } from "@/lib/ui";
