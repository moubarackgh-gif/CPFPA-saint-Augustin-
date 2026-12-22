# Feuille de route et guide d’évolution

Les versions 2 à 5 ci-dessous constituent une feuille de route architecturale. Elles **ne sont pas développées** dans cette première version.

## Feuille de route

- **Version 1 (livrée dans ce projet)** : site vitrine public, carrousel horizontal, catalogue filtrable, fiches de formations et centres, contact, redirections vers la plateforme d’inscription existante, espace d’administration, statistiques de démonstration, annonces, partage WhatsApp et export PDF.
- **Version 2 — Espace apprenant** *(non développé)* : comptes apprenants, profils, documents, historique et suivi des demandes.
- **Version 3 — Cours en ligne** *(non développé)* : cours, chapitres, vidéos, supports PDF, progression, exercices et évaluations contrôlées par droits.
- **Version 4 — Gestion pédagogique** *(non développé)* : enseignants, classes, programmes, emplois du temps, résultats et suivi pédagogique.
- **Version 5 — Services complémentaires** *(non développé)* : notifications, certificats numériques, paiements, intégrations externes autorisées et rapports avancés.

## Comment ajouter un futur module sans casser l’existant

1. **Ajouter une migration SQL additive** (ex. `003_learner_portal.sql`) dans `supabase/migrations/` sans modifier ni supprimer les tables existantes (`formations`, `centres`, `announcements`, `audit_logs`).
2. **Isoler le code** dans un nouveau dossier `src/modules/<nom-module>/` avec ses propres types et composants.
3. **Définir une interface repository** dans `src/repositories/interfaces.ts` avant d’écrire l’implémentation Supabase.
4. **Activer le module via un feature flag** dans `src/app/config.ts` (`featureFlags`).
5. **Charger le module en différé** via `React.lazy` dans `src/app/AppRouter.tsx` pour préserver les performances du site vitrine.
6. **Exécuter `npm run lint`, `npm test` et `npm run build`** avant tout déploiement.

## Procédure de mise à jour

1. Effectuer une sauvegarde complète de la base (voir `docs/backup-restore.md`).
2. Tester la migration additive sur un environnement de préproduction ou une base de test.
3. Fusionner la branche validée sur `main` : Cloudflare Pages publie automatiquement la nouvelle version.
4. Vérifier les pages critiques (accueil, carrousel, catalogue, redirection inscription, `/administration`).
