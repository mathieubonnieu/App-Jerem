# Mon Bowl : application de commande et retrait de repas

Next.js 16 + Supabase. PWA installable (« Sur l'écran d'accueil »).

## Démarrage

1. Installer Node.js 20+ : https://nodejs.org
2. Dans ce dossier :
   ```bash
   npm install
   cp .env.local.example .env.local   # puis remplir les 2 valeurs Supabase
   npm run dev
   ```
3. Ouvrir http://localhost:3000

## Où trouver les clés Supabase
Bouton **Connect** (en haut du dashboard) ou **Project Settings > API** :
- `NEXT_PUBLIC_SUPABASE_URL` : l'URL du projet
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` : la clé « publishable » (ou « anon » si ton projet n'a que celle-ci)

## Réglages Supabase à faire
**Authentication > URL Configuration** :
- Site URL : `http://localhost:3000` (en production : l'adresse Vercel)
- Redirect URLs : ajouter `http://localhost:3000/**`

Sans ça, les liens reçus par e-mail ne reviennent pas dans l'app.

## Structure
- `proxy.ts` + `lib/supabase/proxy.ts` : rafraîchit la session et protège `/vendeur` et `/commandes`
- `lib/supabase/client.ts` / `server.ts` : accès à Supabase (navigateur / serveur)
- `app/login` : connexion, inscription, lien magique
- `app/auth/callback` : retour du lien magique ; `app/auth/signout` : déconnexion
- `app/page.tsx` : menu (lit la table `dishes`, bouton « i » avec allergènes)
- `app/vendeur` : espace vendeur (réservé au rôle `vendor`)
- `app/manifest.ts` + `public/icons` : PWA

## Test sur iPhone
La caméra et l'installation PWA exigent du HTTPS : déploie sur Vercel pour tester pour de vrai.
