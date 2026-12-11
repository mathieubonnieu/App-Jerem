import LoginForm from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 pb-16 pt-10">
      <h1 className="text-4xl font-extrabold leading-none">
        Un compte, <br />
        et c’est parti.
      </h1>
      <p className="mt-3 text-nori/70">Connecte-toi pour commander ton bowl.</p>

      {error && (
        <p className="mt-5 rounded-2xl bg-umeboshi/10 p-3 text-sm text-umeboshi-dark">
          Ce lien n’est plus valide. Demande-en un nouveau avec l’onglet « Lien magique ».
        </p>
      )}

      <div className="mt-6 rounded-3xl bg-white p-5 shadow-[0_1px_0_0_rgb(15_42_31/0.08)] ring-1 ring-nori/10">
        <LoginForm next={next ?? "/"} />
      </div>
    </main>
  );
}
