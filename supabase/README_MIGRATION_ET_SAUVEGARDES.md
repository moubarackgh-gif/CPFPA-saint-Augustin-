# Supabase — précautions de migration et sauvegardes

## Projet actif

Le site CPFPA Saint-Augustin utilise un projet Supabase déjà configuré. Ne pas recréer la base et ne pas importer de jeu de données d'exemple.

## Avant toute migration

1. Vérifier le schéma actuellement utilisé dans Supabase.
2. Comparer ce schéma aux scripts conservés dans supabase/migrations.
3. Vérifier les politiques RLS et les rôles administratifs.
4. Effectuer une sauvegarde PostgreSQL.
5. Faire valider la migration avant son exécution en production.

Les migrations présentes dans ce dépôt sont historiques. Elles peuvent ne pas représenter l'état actuel de la base.

## Configuration frontend

Les seules valeurs publiques attendues côté navigateur sont l'URL Supabase et la clé publishable. Ne jamais placer une clé service_role, un mot de passe de base ou un secret dans une variable VITE_ ou dans le dépôt.

## Sauvegarde

    pg_dump --format=custom --no-owner "$SUPABASE_DB_URL" > cpfpa_backup_$(date +%Y%m%d).dump

Conserver le fichier chiffré hors du dépôt Git public.

## Restauration

Restaurer d'abord dans un environnement isolé, vérifier les données et les accès, puis planifier toute restauration de production avec une sauvegarde de l'état courant.