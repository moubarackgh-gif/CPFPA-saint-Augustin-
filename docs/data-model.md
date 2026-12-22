# Modèle de données — Institut Horizon Formation

Le schéma officiel PostgreSQL est défini dans `supabase/migrations/001_initial_schema.sql` et sécurisé par `supabase/migrations/002_rls_policies.sql`.

## Entités de la Version 1

| Table | Rôle | Lecture publique | Écriture |
| --- | --- | --- | --- |
| `categories` | Catégories de formation (Auto-école, Pro, Préformation, Parascolaire) | Oui | Admin autorisé |
| `centres` | Implantations physiques (Cotonou, Porto-Novo, Abomey-Calavi) | Uniquement `is_published = true` | Admin autorisé |
| `formations` | Contenu publié + `draft_payload` JSONB séparé pour les brouillons | Uniquement `is_published = true` | Admin autorisé |
| `formation_centres` | Relation N-N entre formations et centres | Oui | Admin autorisé |
| `featured_formations` | Sélection, activation et ordre du carrousel | Uniquement `is_enabled = true` | Admin autorisé |
| `announcements` | Annonces avec dates et statut `brouillon` / `publie` | Uniquement publiées et non expirées | Admin autorisé |
| `site_settings` | Coordonnées officielles, cadence carrousel (15–20 s), lien général d’inscription | Oui | Admin autorisé |
| `admin_profiles` | Rôles administratifs liés à `auth.users` (aucun mot de passe stocké) | Non (lecture de son propre profil) | Opération serveur uniquement |
| `analytics_events` | Événements anonymes (`page_view`, `formation_view`, `registration_click`, `whatsapp_click`, `email_click`) | Non | Insertion publique ; lecture admin |
| `audit_logs` | Historique immuable des modifications administratives | Non | Insertion et lecture admin uniquement (ni `UPDATE`, ni `DELETE`) |

## Règles d’intégrité et de sécurité

- **Aucun mot de passe métier** : l’authentification repose exclusivement sur `auth.users` de Supabase Auth.
- **Validation des URL en base** : contraintes `CHECK` imposant le protocole `http://` ou `https://` sur `registration_url` et `general_registration_url`.
- **Distinction brouillon / publié** : les modifications en cours d’une formation ou d’une annonce ne sont jamais exposées aux visiteurs publics.
- **Journal d’audit immuable** : aucune politique RLS de modification ou de suppression n’est déclarée sur `audit_logs`.
- **Non-élévation de privilèges** : aucune politique client `INSERT/UPDATE/DELETE` n’existe sur `admin_profiles`.
