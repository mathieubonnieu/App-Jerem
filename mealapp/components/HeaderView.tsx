import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";

export default function HeaderView({
  loggedIn,
  isVendor,
  displayName,
}: {
  loggedIn: boolean;
  isVendor: boolean;
  displayName: string;
}) {
  return (
    <header className="sticky top-0 z-20">
      <div className={`backdrop-blur ${isVendor ? "bg-nori text-white" : "bg-mist/90 text-nori"}`}>
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <Link href="/" className="flex shrink-0 items-center gap-2">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-umeboshi shadow-[0_2px_0_0_var(--color-umeboshi-dark)]">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M3 11h18a9 9 0 0 1-18 0Z" fill="#fff" />
                  <path d="M15 3l-3 6M18 4l-4 5" />
                </svg>
              </span>
              <span className="whitespace-nowrap font-display text-xl font-extrabold tracking-tight">Pit Stop</span>
            </Link>
            {isVendor && (
              // La pastille est aussi le raccourci vers l'espace vendeur
              <Link
                href="/vendor"
                aria-label="Espace vendeur"
                className="shrink-0 rounded-full bg-edamame px-3 py-1 text-xs font-bold text-nori transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-edamame/40"
              >
                Vendeur →
              </Link>
            )}
          </div>

          <nav className="flex shrink-0 items-center gap-2">
            {loggedIn && !isVendor && (
              <Link
                href="/orders"
                title="Mes commandes"
                aria-label="Mes commandes"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-nori/15 transition-colors hover:border-nori hover:bg-nori hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-umeboshi/40"
              >
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4Z" />
                  <path d="M14 5v2M14 11v2M14 17v2" />
                </svg>
              </Link>
            )}
            {loggedIn ? (
              <Link
                href="/account"
                title="Mon compte"
                aria-label="Mon compte"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-edamame font-display font-bold text-nori transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-umeboshi/40"
              >
                {displayName.charAt(0).toUpperCase()}
              </Link>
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
