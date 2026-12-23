# CPFPA Saint-Augustin — Site vitrine

Site vitrine public et espace privé de gestion du CPFPA Saint-Augustin. Le site présente l'établissement, les domaines de formation, le catalogue, les centres et les moyens de contact. Les inscriptions sont orientées vers les liens officiels configurés par l'établissement.

## Environnement de production

- Dépôt : moubarackgh-gif/CPFPA-saint-Augustin-
- Branche publiée : site-vitrine
- Hébergement : Cloudflare Pages
- Projet : cpfpa-saint-augustin-site
- URL : https://cpfpa-saint-augustin-site.pages.dev
- Compilation : npm run build
- Dossier publié : dist
- Node.js : 22
- Source des données : Supabase

Chaque commit poussé sur site-vitrine déclenche un déploiement Cloudflare Pages. La branche main reste indépendante.

## Fonctionnalités

- Accueil institutionnel et présentation de l'établissement.
- Catalogue filtrable et fiches détaillées des formations.
- Liste et fiches des centres.
- Page établissement et domaines de formation.
- Contact et redirection vers les liens d'inscription officiels.
- Espace privé du Directeur général, protégé par Supabase Auth et les contrôles d'accès en base.
- Gestion des contenus, annonces, coordonnées et statistiques selon les droits configurés.

Les données publiques proviennent de Supabase. En cas d'indisponibilité, le site signale une erreur plutôt que d'afficher des informations fictives.

## Installation et commandes

    npm install
    npm run dev
    npm run lint
    npm test
    npm run build

npm test vérifie les fonctions de validation des URL, e-mails, téléphones, liens WhatsApp, durée du carrousel et textes.

## Variables d'environnement

Copier .env.example vers .env et renseigner les valeurs de l'environnement :

- VITE_APP_ENV : development ou production.
- VITE_SUPABASE_URL : URL du projet Supabase.
- VITE_SUPABASE_PUBLISHABLE_KEY : clé publique publishable Supabase.
- VITE_REGISTRATION_PLATFORM_URL : URL HTTPS officielle d'inscription, si disponible.
- VITE_SHOW_TESTIMONIALS : affiche ou masque les témoignages.
- VITE_CAROUSEL_INTERVAL_SECONDS : durée de rotation du carrousel, bornée par la configuration applicative.
- VITE_ANALYTICS_ENABLED : active ou désactive les événements analytiques.

Ne jamais ajouter une clé service_role, un mot de passe ou un secret dans une variable VITE_ ou dans le dépôt.

## Organisation

- src/app : routes et configuration.
- src/components : composants partagés.
- src/modules : accueil, formations, centres, établissement, contact, administration et analytique.
- src/repositories : accès aux données Supabase.
- src/services : services métier.
- src/utils : validation.
- src/styles : styles et variables de design.
- supabase/migrations : scripts SQL historiques à comparer au schéma de production avant toute réutilisation.
- tests : vérifications automatisées des fonctions utilitaires.
- docs : documentation technique.
- public : ressources publiques, règles HTTP et sitemap.

## Documentation

- docs/DEPLOIEMENT.md : déploiement Cloudflare Pages.
- docs/architecture.md : organisation technique.
- docs/data-model.md : modèle de données historique.
- docs/backup-restore.md : sauvegardes et restauration.
- docs/evolution.md : règles de maintenance et évolutions.

## Règles de maintenance

- Ne pas remplacer les contenus réels par des données d'exemple.
- Ne pas exécuter un ancien script SQL sur la base de production sans comparaison préalable et sauvegarde.
- Ne pas modifier la bannière graphique officielle, le logo ou les contenus validés sans demande explicite.
- Toute modification doit rester ciblée, être compilée et vérifiée avant publication.