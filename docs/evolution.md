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


## Évolution — espace Directeur général et statistiques réelles

- Espace privé renommé et accessible via `/directeurgénéral` ; l’ancienne route `/administration` redirige vers la nouvelle.
- Collecte analytique activée uniquement en production, avec événements minimisés (type, chemin, appareil) ; aucune donnée nominative ni adresse IP n’est enregistrée dans `analytics_events`.
- Lecture des événements dans le panel via la session authentifiée du Directeur général et les politiques RLS existantes.
- Les inscriptions confirmées restent distinctes des clics d’intention et nécessitent une synchronisation autorisée avec la plateforme d’inscription.


## Gestion institutionnelle — espace Directeur général

- Ajout des écrans CRUD Supabase pour les centres, la FAQ, les avantages institutionnels et les témoignages.
- Les éléments peuvent être créés, consultés, modifiés, publiés, retirés du site ou supprimés après confirmation.
- Les écritures utilisent la session Auth active ; les politiques RLS existantes restent la barrière d'autorisation.
- Les témoignages ne peuvent être publiés que si le consentement explicite est confirmé.
- Aucun contenu fictif n'a été ajouté à la base officielle. Les tables centres, FAQ, avantages et témoignages étaient vides lors de la vérification.
- Le site public reste volontairement en mode démonstration jusqu'à réception et validation des coordonnées, descriptions, programmes, dates, tarifs et témoignages officiels par la direction.
