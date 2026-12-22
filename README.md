# Institut Horizon Formation — Site vitrine & Administration (Version 1)

Application web modulaire destinée à présenter l’**Institut Horizon Formation**, ses formations (avec mise en avant prioritaire du pôle auto-école) et ses trois centres (Cotonou, Porto-Novo, Abomey-Calavi), tout en orientant les visiteurs vers la plateforme d’inscription existante et en offrant un espace d’administration privé prêt pour Supabase.

## État actuel

- **Mode actif par défaut** : démonstration locale (`VITE_DATA_SOURCE=demo`). Toutes les données (tarifs, dates, coordonnées, témoignages, statistiques et journal d’audit) sont **fictives** et conservées localement dans le navigateur.
- **Aucune dépendance payante obligatoire** : le site fonctionne de manière autonome dès l’installation.
- **Intégrations préparées (non activées)** : Supabase PostgreSQL / Auth (`supabase/`), API externe d’inscriptions confirmées (`registrationRedirectService.ts`), et déploiement Cloudflare Pages (`public/_redirects`, `public/_headers`).

## Démarrage rapide

```bash
npm install
npm run dev      # Développement local
npm run lint     # Vérification TypeScript
npm test         # Tests de non-régression
npm run build    # Compilation de production (dist/)
```

## Variables d’environnement

Copiez `.env.example` vers `.env` pour personnaliser l’environnement :

| Variable | Valeurs | Rôle |
| --- | --- | --- |
| `VITE_APP_ENV` | `development` \| `demo` \| `production` | Distingue l’environnement actif |
| `VITE_DATA_SOURCE` | `demo` \| `supabase` | Sélectionne les dépôts de données |
| `VITE_SUPABASE_URL` | URL HTTPS | Adresse publique du projet Supabase |
| `VITE_SUPABASE_ANON_KEY` | Clé publique anon | Clé publique Supabase (jamais `service_role`) |
| `VITE_REGISTRATION_PLATFORM_URL` | URL HTTPS | Lien général vers la plateforme d’inscription existante |
| `VITE_SHOW_TESTIMONIALS` | `true` \| `false` | Active ou masque la section témoignages |
| `VITE_CAROUSEL_INTERVAL_SECONDS` | `15` à `20` | Cadence par défaut du carrousel |

## Documentation complète

- [`docs/architecture.md`](docs/architecture.md) — Organisation modulaire, dépendances et flux de données
- [`docs/data-model.md`](docs/data-model.md) — Schéma PostgreSQL, relations et règles d’accès
- [`docs/deployment.md`](docs/deployment.md) — Déploiement Cloudflare Pages, domaine, Supabase et transfert de propriété
- [`docs/backup-restore.md`](docs/backup-restore.md) — Sauvegardes, restauration et retour arrière
- [`docs/evolution.md`](docs/evolution.md) — Feuille de route (V2 à V5) et ajout sécurisé de futurs modules
- [`docs/proposition-commerciale-base.md`](docs/proposition-commerciale-base.md) — Base Markdown pour le futur dossier de présentation client
