// Affiche ?error=... ou ?ok=... passés dans l'URL par les actions serveur
export default function Notice({ error, ok }: { error?: string; ok?: string }) {
  if (error) {
    return <p role="alert" className="mb-5 rounded-2xl bg-umeboshi/10 p-3 text-sm font-medium text-umeboshi-dark">{error}</p>;
  }
  if (ok) {
    return <p role="status" className="mb-5 rounded-2xl bg-edamame/50 p-3 text-sm font-medium text-nori">{ok}</p>;
  }
  return null;
}
