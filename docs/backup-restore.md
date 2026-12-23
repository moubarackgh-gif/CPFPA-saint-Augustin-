# Sauvegardes, restauration et retour arrière — CPFPA Saint-Augustin

## Sauvegardes recommandées

- Avant toute migration ou modification majeure, exporter la base PostgreSQL.
- Vérifier les sauvegardes disponibles dans Supabase avant une opération sensible.
- Conserver les sauvegardes chiffrées hors du dépôt Git public.
- Conserver le code source dans Git et identifier les versions stables par commit.

### Export PostgreSQL

    pg_dump --format=custom --no-owner "$SUPABASE_DB_URL" > cpfpa_backup_$(date +%Y%m%d).dump

## Restauration

1. Restaurer d'abord l'export dans un environnement isolé, jamais directement en production.
2. Vérifier la cohérence des tables et les droits d'accès.
3. Confirmer que les contenus publiés, les comptes administrateurs et l'historique sont présents.
4. N'effectuer une restauration en production qu'après validation et sauvegarde préalable de l'état courant.

Commande indicative :

    pg_restore --clean --no-owner --dbname="$TARGET_DB_URL" cpfpa_backup_YYYYMMDD.dump

Ne pas supprimer l'historique d'audit lors d'une restauration partielle.

## Retour à une version stable

- Frontend : utiliser Cloudflare Pages pour sélectionner une version de déploiement stable et effectuer un rollback si nécessaire.
- Base de données : privilégier des migrations additives et vérifier leur compatibilité avec le frontend en production.

## Précaution

Les scripts SQL historiques présents dans le dépôt ne constituent pas automatiquement une description fidèle de la base Supabase actuellement utilisée. Comparer le schéma réel avant toute restauration ou migration.