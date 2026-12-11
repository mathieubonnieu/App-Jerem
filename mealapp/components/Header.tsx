import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button, ButtonLink } from "@/components/ui/Button";

export default async function Header() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;

  let role: string | null = null;
  let firstName = "";
  if (user) {
    const { data, error } = await supabase
      .from("profiles")
      .select("role, first_name")
      .eq("id", user.id)
      .single();
    if (error) console.error("Header profil :", error.message);
    role = data?.role ?? null;
    firstName = data?.first_name ?? "";
  }

  const isVendor = role === "vendor";
  const displayName = firstName || user?.email?.split("@")[0] || "";

  return (
    <header className="sticky top-0 z-20">
      <div
        className={`backdrop-blur ${
          isVendor ? "bg-nori text-white" : "bg-mist/90 text-nori"
        }`}
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-umeboshi shadow-[0_2px_0_0_var(--color-umeboshi-dark)]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M3 11h18a9 9 0 0 1-18 0Z" fill="#fff" />
                <path d="M15 3l-3 6M18 4l-4 5" />
              </svg>
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight">Pit Stop</span>
            {isVendor && (
              <span className="rounded-full bg-edamame px-2.5 py-0.5 text-xs font-bold text-nori">
                Vendeur
              </span>
            )}
          </Link>

          <nav className="flex items-center gap-2">
            {isVendor && (
              <ButtonLink href="/vendeur" variant="ghost" size="sm" className="hidden text-white/80 hover:bg-white/10 hover:text-white sm:inline-flex">
                Espace vendeur
              </ButtonLink>
            )}
            {user ? (
              <>
                <span
                  title={displayName}
                  className="grid h-9 w-9 place-items-center rounded-full bg-edamame font-display font-bold text-nori"
                >
                  {displayName.charAt(0).toUpperCase()}
                </span>
                <form action="/auth/signout" method="post">
                  <Button
                    variant={isVendor ? "ghost" : "outline"}
                    size="sm"
                    className={isVendor ? "text-white/80 hover:bg-white/10 hover:text-white" : ""}
                  >
                    Déconnexion
                  </Button>
                </form>
              </>
            ) : (
              <ButtonLink href="/login" variant="dark" size="sm">
                Connexion
              </ButtonLink>
            )}
          </nav>
        </div>
      </div>
      {/* Le damier : signature de la marque */}
      <div className="checker h-2" aria-hidden />
    </header>
  );
}
