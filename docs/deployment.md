# Guide de déploiement et propriété — Institut Horizon Formation

## Architecture cible économique

- **Hébergement vitrine** : Cloudflare Pages (offre gratuite adaptée au démarrage).
- **Base de données et authentification** : Supabase PostgreSQL + Supabase Auth (offre gratuite dans ses limites respectives).
- **Stockage médias (optionnel)** : Supabase Storage uniquement lorsque le téléversement dynamique d’images sera activé.
- **Versionnement** : dépôt GitHub appartenant à l’organisation de l’établissement.
- **Nom de domaine** : enregistré directement au nom de l’établissement chez un bureau d’enregistrement indépendant.

## 1. Configuration Supabase

1. Créez un projet Supabase au nom de l’établissement.
2. Exécutez `supabase/migrations/001_initial_schema.sql` dans **SQL Editor**.
3. Exécutez `supabase/migrations/002_rls_policies.sql` pour activer le Row Level Security.
4. Importez `supabase/seed.sql`, puis remplacez immédiatement les données fictives par les informations officielles.
5. Créez le compte du directeur général dans **Authentication → Users** (e-mail + mot de passe fort + double authentification recommandée).
6. Ajoutez la ligne correspondante dans `public.admin_profiles` avec son `user_id` et le rôle `directeur_general`.
7. Ne placez **jamais** la clé `service_role` dans le frontend ou sur Cloudflare Pages.

## 2. Déploiement sur Cloudflare Pages

1. Connectez le dépôt GitHub à **Cloudflare Pages**.
2. Paramètres de compilation :
   - **Commande de build** : `npm run build`
   - **Dossier de sortie** : `dist`
3. Ajoutez les variables d’environnement **publiques** (onglet *Settings → Environment variables*) :
   - `VITE_APP_ENV=production`
   - `VITE_DATA_SOURCE=supabase`
   - `VITE_SUPABASE_URL=...`
   - `VITE_SUPABASE_ANON_KEY=...`
   - `VITE_REGISTRATION_PLATFORM_URL=https://...`
4. Les fichiers `public/_redirects` et `public/_headers` sont copiés automatiquement dans `dist/` pour gérer le routage SPA, les en-têtes de sécurité et l’exclusion de mise en cache sur `/administration`.
5. Avant l’ouverture officielle, remplacez `https://horizon-formation.example` dans `public/robots.txt` et `public/sitemap.xml` par votre nom de domaine définitif.

## 3. Configuration du nom de domaine

- L’établissement achète et conserve la propriété exclusive du domaine.
- Dans Cloudflare Pages → *Custom domains*, déclarez le domaine principal (`www` et racine) et suivez les enregistrements DNS demandés.
- En cas de changement d’hébergeur ultérieur, il suffit de pointer les DNS vers le nouvel hébergeur sans perdre les données stockées dans Supabase.

## 4. Propriété, transfert et retrait des accès développeur

À la livraison définitive :

1. Vérifiez que l’établissement détient le rôle **Owner** sur le compte GitHub, Cloudflare Pages, Supabase et le registrar du domaine.
2. Retirez le développeur des collaborateurs GitHub et des membres Cloudflare Pages / Supabase (ou désactivez son profil dans `public.admin_profiles`).
3. Effectuez une rotation de la clé publique/mots de passe si un partage temporaire a eu lieu.
4. Vérifiez le fonctionnement d’une connexion administrateur avec le seul compte officiel de l’établissement.
