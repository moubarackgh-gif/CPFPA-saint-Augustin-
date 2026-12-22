# Dossier de présentation — Site vitrine et pilotage de l’Institut Horizon Formation

> **Document de travail** : base rédactionnelle destinée à être adaptée et mise en page ultérieurement au format PDF. Aucun tarif ni engagement contractuel n’est fixé dans ce fichier.

## 1. Vision du projet

Doté de plusieurs centres de formation (Cotonou, Porto-Novo et Abomey-Calavi), l’établissement a besoin d’un portail institutionnel clair, rapide et rassurant sur smartphone comme sur ordinateur. Ce site vitrine valorise l’offre de formation — avec une visibilité prioritaire sur le pôle **auto-école** — et oriente efficacement les visiteurs vers la **plateforme d’inscription déjà existante**.

## 2. Fonctionnalités du site vitrine (Version 1)

- Page d’accueil institutionnelle avec bannière principale, présentation, carrousel horizontal des formations à la une, mise en avant auto-école, centres, annonces, témoignages désactivables et FAQ interactive.
- Catalogue dynamique filtrable par mot-clé, catégorie, centre et disponibilité.
- Fiches détaillées et partageables individuellement (durée, tarif, dates, conditions d’admission, centres associés, bouton « S’inscrire », copie du lien et partage WhatsApp).
- Pages dédiées aux centres de formation, à l’établissement et au contact.
- Optimisations pour smartphones modestes, connexions mobiles instables et référencement naturel des pages publiques (sans indexation de l’administration).

## 3. Avantages pour l’établissement

- Image moderne, sérieuse et cohérente sur l’ensemble des centres.
- Autonomie de la direction sur les informations courantes (tarifs, dates, disponibilités, annonces, coordonnées, formations à la une) sans dépendance technique quotidienne.
- Aucun remplacement risqué de la plateforme d’inscription déjà opérationnelle.
- Maîtrise budgétaire grâce à une architecture sobre compatible avec des offres d’hébergement gratuites au démarrage.

## 4. Fonctionnalités administratives (Direction générale)

- Tableau de bord clair distinguant obligatoirement : **visites du site**, **clics sur « S’inscrire »** et **inscriptions confirmées** (affichées comme « données non disponibles » tant qu’aucune API autorisée n’est connectée).
- Graphiques de tendance, filtres par période, comparaison entre deux périodes et export PDF mensuel.
- Modification encadrée des formations avec flux brouillon, prévisualisation, publication et annulation.
- Réglage du carrousel (sélection, ordre, cadence entre 15 et 20 secondes).
- Gestion des annonces (brouillons privés et publications avec date de fin facultative), des coordonnées officielles et des liens d’inscription.
- Historique immuable des modifications administratives.

## 5. Intégration avec la plateforme d’inscription existante

- **En Version 1** : redirection externe sécurisée depuis chaque bouton « S’inscrire » avec priorité au lien spécifique de la formation puis repli sur le lien général.
- **Évolution ultérieure possible** : adaptateur prêt à recevoir une API officielle et documentée si le développeur de la plateforme existante autorise la récupération des inscriptions confirmées.

## 6. Possibilités d’évolution (hors périmètre V1)

- **V2** : Espace apprenant (comptes, profils, documents, suivi).
- **V3** : Cours en ligne (chapitres, vidéos, PDF, progression, exercices).
- **V4** : Gestion pédagogique (enseignants, classes, emplois du temps, résultats).
- **V5** : Services complémentaires (notifications, certificats numériques, paiements, rapports avancés).

## 7. Coûts initiaux et récurrents (à renseigner)

| Poste | Type | Montant estimatif (à compléter) |
| --- | --- | --- |
| Nom de domaine | Annuel | `[À renseigner]` |
| Hébergement Cloudflare Pages | Mensuel / Annuel | `[Offre gratuite au démarrage — à confirmer]` |
| Base Supabase PostgreSQL & Auth | Mensuel | `[Offre gratuite au démarrage — à confirmer]` |
| Conception / intégration initiale V1 | Ponctuel | `[À renseigner]` |
| Connexion données réelles & mise en ligne | Ponctuel | `[À renseigner]` |
| Maintenance & évolutions futures | Optionnel | `[À renseigner]` |

## 8. Phases de réalisation

1. **Phase 1 — Site vitrine (réalisée en démonstration)** : design, navigation, carrousel, catalogue, centres, contact, redirections.
2. **Phase 2 — Administration & préparation Supabase (réalisée en démonstration)** : tableau de bord, éditeurs encadrés, export PDF, scripts SQL et RLS.
3. **Phase 3 — Connexion officielle & mise en production** : remplacement des données fictives, activation de Supabase Auth, configuration du domaine et retrait des accès temporaires.

## 9. Limites de la première livraison

- Les données affichées actuellement sont **fictives** et destinées à la démonstration.
- Aucun compte apprenant, cours en ligne, paiement ou synchronisation réelle des inscriptions confirmées n’est inclus en V1.
- Le formulaire de contact fonctionne en simulation locale tant que la base et le routage e-mail ne sont pas branchés.

## 10. Responsabilités respectives

- **Établissement** : propriété et gestion du nom de domaine, des comptes d’hébergement/base de données et des comptes administrateurs ; fourniture et validation des textes, tarifs, dates, photos officielles et URL d’inscription.
- **Développeur** : mise en œuvre technique, respect des règles de sécurité, documentation, accompagnement au déploiement et retrait propre des accès temporaires après livraison.
