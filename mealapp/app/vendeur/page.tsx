import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function VendorPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login?next=/vendeur");

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, role")
    .eq("id", auth.user.id)
    .single();

  // Double protection : le proxy vérifie la connexion, cette page vérifie le rôle
  if (profile?.role !== "vendor") redirect("/");

  const { count: dishCount } = await supabase.from("dishes").select("*", { count: "exact", head: true });
  const { count: orderCount } = await supabase.from("orders").select("*", { count: "exact", head: true });

  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-6">
      <h1 className="mb-1 text-2xl font-bold">Espace vendeur</h1>
      <p className="mb-6 text-neutral-600">Connecté en tant que {profile.first_name || auth.user.email}.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-neutral-200 bg-white p-4">
          <p className="text-3xl font-bold">{dishCount ?? 0}</p>
          <p className="text-sm text-neutral-500">plats au menu</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-4">
          <p className="text-3xl font-bold">{orderCount ?? 0}</p>
          <p className="text-sm text-neutral-500">commandes</p>
        </div>
      </div>
    </main>
  );
}
