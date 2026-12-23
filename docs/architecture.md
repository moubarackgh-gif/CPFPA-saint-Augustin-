# Architecture technique — CPFPA Saint-Augustin

## Principes

- Application React, TypeScript et Vite.
- Organisation modulaire par domaine fonctionnel.
- Source des données de production : Supabase.
- Hébergement et publication continue : Cloudflare Pages.
- Chargement différé des pages secondaires et de l'espace d'administration.
- Aucune donnée fictive ne doit être présentée comme information officielle.

## Organisation du dépôt

- src/app : routes et configuration.
- src/assets/images : visuels utilisés par le site.
- src/components/layout : en-tête, pied de page et mise en page.
- src/components/ui : composants d'interface partagés.
- src/hooks : hooks communs.
- src/lib : client d'authentification Supabase.
- src/modules/administration : espace privé du Directeur général.
- src/modules/analytics : statistiques et rapports.
- src/modules/centres : liste et fiches des centres.
- src/modules/contact : formulaire et coordonnées.
- src/modules/formations : catalogue et fiches de formation.
- src/modules/home : accueil et ses sections.
- src/modules/institution : présentation de l'établissement.
- src/modules/integrations : partage et intégrations externes.
- src/repositories : accès aux données Supabase.
- src/services : services métier.
- src/styles : variables de design et styles.
- src/types : contrats TypeScript.
- src/utils : validation et fonctions utilitaires.
- supabase/migrations : scripts SQL historiques à vérifier avant réutilisation.
- tests : vérifications automatisées des fonctions utilitaires.
- docs : documentation technique.
- public : fichiers publics, règles HTTP et sitemap.

## Flux de données

Les pages utilisent les services métier de src/services, qui s'appuient sur les dépôts Supabase de src/repositories. Les contenus publics sont filtrés selon leur état de publication. En cas d'erreur de lecture, le site signale l'indisponibilité au lieu de basculer vers des données fictives.

## Routes publiques

- / : accueil.
- /formations : catalogue.
- /formations/:slug : fiche de formation.
- /centres : liste des centres.
- /centres/:slug : fiche d'un centre.
- /etablissement : présentation institutionnelle.
- /contact : contact.

L'espace privé du Directeur général utilise la route déclarée dans src/app/routes.ts. Les anciennes routes d'administration redirigent vers cette route.

## Sécurité et maintenance

- Les contrôles d'accès doivent être appliqués côté Supabase (Auth et RLS), pas uniquement dans l'interface.
- Les clés secrètes ne doivent jamais être intégrées au code client.
- Les scripts SQL conservés dans le dépôt peuvent représenter une structure antérieure : comparer leur contenu au schéma actuellement utilisé avant toute exécution.
- Toute évolution doit préserver les contenus officiels et les composants graphiques validés.