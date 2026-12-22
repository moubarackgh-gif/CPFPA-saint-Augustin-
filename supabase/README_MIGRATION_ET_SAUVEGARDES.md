# Guide de migration Supabase et procédures de sauvegarde

## 1. Passage du mode démonstration à Supabase
1. Créez un projet Supabase PostgreSQL.
2. Exécutez `supabase/migrations/001_initial_schema.sql` puis `002_rls_policies.sql`.
3. Importez les données initiales via `supabase/seed.sql` (puis remplacez les coordonnées et tarifs fictifs par les données officielles).
4. Créez le compte du directeur général dans **Supabase Auth → Users**, puis insérez son `user_id` dans `public.admin_profiles` avec le rôle `directeur_general`.
5. Configurez dans Cloudflare Pages les variables publiques uniquement :
   - `VITE_DATA_SOURCE=supabase`
   - `VITE_SUPABASE_URL=...`
   - `VITE_SUPABASE_ANON_KEY=...`
   - `VITE_REGISTRATION_PLATFORM_URL=...`

**Règle critique :** ne placez jamais la clé `service_role` ni de mot de passe base de données dans le frontend ou dans une variable préfixée `VITE_`.

## 2. Sauvegardes et restauration
- **Sauvegardes automatiques quotidiennes** : activez-les dans Supabase (Database → Backups).
- **Export manuel avant une opération importante** :
  ```bash
  pg_dump --format=custom --no-owner "$SUPABASE_DB_URL" > horizon_backup_$(date +%Y%m%d).dump
  ```
- **Restauration sur un environnement de test** :
  ```bash
  pg_restore --clean --no-owner --dbname="$TARGET_DB_URL" horizon_backup_YYYYMMDD.dump
  ```
- **Journal d'audit** : les entrées de `public.audit_logs` sont en ajout seul (aucune modification ni suppression autorisée par les règles RLS).
