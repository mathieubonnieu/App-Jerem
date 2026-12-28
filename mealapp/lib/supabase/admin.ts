import { createClient } from "@supabase/supabase-js";

// Client « administrateur » : contourne la sécurité par ligne (RLS).
// À utiliser UNIQUEMENT dans le code serveur (webhook, actions), après avoir vérifié
// que l'utilisateur a le droit de faire l'opération. Ne jamais l'importer dans un composant client.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_SERVICE_ROLE_KEY manquante dans .env.local");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
