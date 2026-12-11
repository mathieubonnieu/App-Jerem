import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Header() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;

  let role: string | null = null;
  let firstName = "";
  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("role, first_name")
      .eq("id", user.id)
      .single();
    role = data?.role ?? null;
    firstName = data?.first_name ?? "";
  }

  return (
    <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-5 py-3">
        <Link href="/" className="text-lg font-bold">🍚 Pit Stop</Link>
        <nav className="flex items-center gap-4 text-sm">
          {user && (
            <span className="text-neutral-600">
              Salut {firstName || user.email?.split("@")[0]}
              {role === "vendor" && " 👨‍🍳"}
            </span>
          )}
          {role === "vendor" && (
            <Link href="/vendeur" className="font-medium text-orange-700">Espace vendeur</Link>
          )}
          {user ? (
            <form action="/auth/signout" method="post">
              <button className="text-neutral-500">Déconnexion</button>
            </form>
          ) : (
            <Link href="/login" className="font-medium text-orange-700">Connexion</Link>
          )}
        </nav>
      </div>
    </header>
  );
}