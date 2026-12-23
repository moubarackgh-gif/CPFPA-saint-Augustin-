# Déploiement et propriété — CPFPA Saint-Augustin

## Environnement actuellement configuré

- Hébergement : Cloudflare Pages.
- Projet Cloudflare : cpfpa-saint-augustin-site.
- Branche de production : site-vitrine.
- URL publique : https://cpfpa-saint-augustin-site.pages.dev.
- Commande : npm run build.
- Dossier de sortie : dist.
- Version Node.js : 22.
- Données et authentification : projet Supabase configuré pour le CPFPA.

## Variables Cloudflare

Configurer uniquement les variables nécessaires au frontend :

- VITE_APP_ENV=production
- VITE_SUPABASE_URL : URL du projet Supabase CPFPA.
- VITE_SUPABASE_PUBLISHABLE_KEY : clé publique publishable.
- VITE_ANALYTICS_ENABLED : valeur conforme au choix de l'établissement.
- VITE_REGISTRATION_PLATFORM_URL : URL officielle si elle est communiquée.

Ne jamais placer une clé service_role, un mot de passe ou un secret dans une variable VITE_ ou dans le dépôt.

## Publication

Les commits poussés sur site-vitrine déclenchent un déploiement Cloudflare Pages. Vérifier le build et le statut final dans Cloudflare avant d'annoncer une mise en production.

## Base de données

Le site utilise la base Supabase déjà configurée. Les scripts présents dans supabase/migrations sont des fichiers historiques du dépôt et ne doivent pas être exécutés sur la base active sans comparaison préalable du schéma, sauvegarde et validation.

Aucun fichier de données fictives ou seed de démonstration ne doit être utilisé pour initialiser la base CPFPA.

## Propriété et accès

À la livraison définitive, vérifier que l'établissement détient les accès propriétaires à GitHub, Cloudflare, Supabase et au registrar du domaine. Les accès développeur temporaires peuvent ensuite être retirés par la direction.