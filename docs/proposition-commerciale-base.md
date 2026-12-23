# Dossier de cadrage — Site vitrine CPFPA Saint-Augustin

> Document de travail interne. Les informations institutionnelles, tarifs, dates, engagements et coûts doivent être validés par la direction avant toute diffusion externe.

## Objectif

Présenter le CPFPA Saint-Augustin sur un site accessible sur smartphone et ordinateur, valoriser ses domaines de formation et orienter les visiteurs vers les canaux officiels d'inscription. Le site vitrine complète la plateforme d'inscription existante ; il ne la remplace pas.

## Périmètre fonctionnel

- Accueil institutionnel avec bannière officielle, présentation et sections de formation.
- Page établissement avec les domaines de formation professionnelle et formation auto-école.
- Catalogue et fiches détaillées des formations.
- Présentation des centres : Parakou (siège principal), Kandi, Savalou, Banikoara, Ouèssè et Bohicon.
- Page de contact avec les coordonnées validées.
- Redirection vers la plateforme d'inscription existante lorsque son URL officielle est configurée.
- Espace privé de gestion des contenus publiés, des informations de formation et des coordonnées, selon les droits attribués.

## Administration

L'administration doit rester simple et permettre la mise à jour des informations des fiches existantes sans intervention dans le code. Elle ne doit pas permettre l'ajout de nouvelles formations sans décision explicite de la direction.

Les données affichées publiquement doivent correspondre aux contenus validés et publiés. Les inscriptions confirmées ne doivent pas être confondues avec les simples clics de redirection.

## Architecture technique

- Frontend : React, TypeScript et Vite.
- Hébergement : Cloudflare Pages.
- Données et authentification : Supabase.
- Dépôt de code : GitHub, branche de production site-vitrine.

## Éléments à confirmer avant toute diffusion commerciale

- Tarifs et frais éventuels.
- Dates de rentrée et disponibilités.
- Conditions d'admission par formation.
- URL externe officielle d'inscription.
- Coûts du nom de domaine et des éventuels services tiers.
- Modalités contractuelles, maintenance et évolutions.

Ce document ne constitue ni une grille tarifaire ni un engagement contractuel.