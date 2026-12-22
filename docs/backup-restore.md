# Sauvegardes, restauration et retour arrière

## 1. Sauvegardes recommandées

- **Avant toute migration ou modification majeure** : déclencher un export manuel de la base PostgreSQL.
- **Sauvegardes automatiques** : activer les sauvegardes quotidiennes Supabase (Database → Backups).
- **Code source** : chaque version stable est étiquetée dans Git (`git tag v1.0.0`).

### Export manuel PostgreSQL

```bash
pg_dump --format=custom --no-owner "$SUPABASE_DB_URL" > horizon_backup_$(date +%Y%m%d).dump
```

Conservez le fichier chiffré hors du dépôt Git public.

## 2. Restauration de la base de données

1. Testez toujours la restauration sur une **base cible de test** avant de toucher la production :
   ```bash
   pg_restore --clean --no-owner --dbname="$TARGET_DB_URL" horizon_backup_YYYYMMDD.dump
   ```
2. Vérifiez l’intégrité des tables clés : `centres`, `formations`, `formation_centres`, `announcements`, `site_settings`, `audit_logs`.
3. Ne supprimez jamais l’historique `audit_logs` lors d’une restauration partielle.

## 3. Stratégie de retour à une version stable (Rollback)

- **Frontend (Cloudflare Pages)** : ouvrez *Deployments*, sélectionnez la dernière version stable validée et cliquez sur **Rollback to this deployment** (effet immédiat).
- **Base de données** : privilégiez des migrations additives (ajout de tables/colonnes optionnelles). Ainsi, un retour arrière du frontend reste compatible avec le schéma déjà en place sans perte de données.

## 4. Mode démonstration local

En mode démonstration, les données sont stockées dans le navigateur de l’utilisateur (`localStorage` sous la clé `ihf_demo_store_v1`) et peuvent être restaurées à tout moment depuis **Administration → Paramètres autorisés → Réinitialiser les données de démonstration**.
