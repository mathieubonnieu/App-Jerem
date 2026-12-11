// Affiche ?error=... ou ?ok=... passés dans l'URL par les actions serveur
export default function Notice({ error, ok }: { error?: string; ok?: string }) {
  if (error) {
    return <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>;
  }
  if (ok) {
    return <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{ok}</p>;
  }
  return null;
}
