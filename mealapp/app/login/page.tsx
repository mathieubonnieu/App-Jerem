import LoginForm from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  return (
    <main className="mx-auto w-full max-w-md px-5 py-10">
      <h1 className="mb-1 text-2xl font-bold">Bienvenue 👋</h1>
      <p className="mb-6 text-neutral-600">Connecte-toi pour commander ton repas.</p>
      {error && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          Le lien n’est plus valide. Demande-en un nouveau.
        </p>
      )}
      <LoginForm next={next ?? "/"} />
    </main>
  );
}
