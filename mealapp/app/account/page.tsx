import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button, ButtonLink } from "@/components/ui/Button";
import ProfileForms from "./ProfileForms";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login?next=/account");

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, last_name")
    .eq("id", auth.user.id)
    .single();

  const firstName = profile?.first_name ?? "";
  const lastName = profile?.last_name ?? "";
  const initial = (firstName || auth.user.email || "?").charAt(0).toUpperCase();

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-5 pb-16 pt-8">
      <div className="mb-8 flex items-center gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-edamame font-display text-3xl font-extrabold">
          {initial}
        </span>
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold leading-tight">Mon compte</h1>
          <p className="truncate text-nori/60">{auth.user.email}</p>
        </div>
      </div>

      <ButtonLink href="/orders" variant="dark" className="mb-5 w-full">
        Mes commandes
      </ButtonLink>

      <ProfileForms
        userId={auth.user.id}
        email={auth.user.email ?? ""}
        pendingEmail={auth.user.new_email ?? null}
        firstName={firstName}
        lastName={lastName}
      />

      <section className="mt-5 flex items-center justify-between gap-4 rounded-3xl bg-white p-5 ring-1 ring-nori/10">
        <div>
          <h2 className="text-xl font-extrabold">Déconnexion</h2>
          <p className="mt-1 text-sm text-nori/60">Tu pourras te reconnecter à tout moment.</p>
        </div>
        <form action="/auth/signout" method="post">
          <Button variant="outline">Se déconnecter</Button>
        </form>
      </section>
    </main>
  );
}
