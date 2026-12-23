# Maintenance et évolutions — CPFPA Saint-Augustin

## Fonctionnalités présentes

- Site vitrine public et navigation responsive.
- Présentation institutionnelle et domaines de formation.
- Catalogue et fiches de formation alimentés par Supabase.
- Liste et fiches des centres.
- Contact et redirection vers les liens d'inscription configurés.
- Espace privé du Directeur général.
- Gestion des contenus, annonces, coordonnées et statistiques selon les droits disponibles.
- Publication automatique sur Cloudflare Pages depuis la branche site-vitrine.

## Principes de modification

1. Modifier uniquement les fichiers nécessaires à la demande.
2. Préserver les contenus institutionnels validés, le logo et la bannière officielle.
3. Ne pas créer de nouvelles fiches de formation sans instruction explicite.
4. Ne pas introduire de données d'exemple dans les données publiques.
5. Vérifier les règles RLS et les permissions avant toute modification de l'administration.
6. Comparer les migrations SQL historiques au schéma Supabase réel avant toute exécution.
7. Lancer npm run lint, npm test et npm run build.
8. Vérifier le statut Cloudflare avant d'annoncer une mise en production.

## Modules futurs

Les espaces apprenants, cours en ligne, outils de gestion pédagogique et services complémentaires ne doivent être ajoutés qu'après validation du périmètre, des besoins et des droits d'accès. Ils ne font pas partie des évolutions automatiques du site vitrine.

## Données et publication

Les données institutionnelles, tarifs, dates, conditions et coordonnées doivent provenir d'informations confirmées par l'établissement. Les données de production ne doivent jamais être remplacées par des valeurs fictives.