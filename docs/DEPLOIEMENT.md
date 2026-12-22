# Déploiement du site vitrine CPFPA Saint-Augustin

## Hébergement

- Plateforme : Cloudflare Pages
- Projet : `cpfpa-saint-augustin-site`
- Branche de déploiement : `site-vitrine`
- Commande de build : `npm run build`
- Répertoire publié : `dist`
- Version Node.js : `22`

## Séparation des environnements

La branche `main` du dépôt reste indépendante. Les évolutions du site vitrine sont préparées et déployées depuis `site-vitrine`, afin de préserver la version de référence.

## Sécurité de l'administration

L'accès administratif reste fermé tant que Supabase Auth et les contrôles d'autorisation côté base de données ne sont pas activés. Aucun accès de démonstration automatique ne doit être réintroduit.
