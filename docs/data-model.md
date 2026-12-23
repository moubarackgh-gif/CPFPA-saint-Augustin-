# Modèle de données — CPFPA Saint-Augustin

## Principe

Le site public lit ses contenus depuis le projet Supabase configuré. Les tables et champs disponibles en production doivent être vérifiés directement dans Supabase avant toute migration ou documentation détaillée. Les scripts SQL conservés dans ce dépôt correspondent à une base technique antérieure et ne doivent pas être considérés comme la référence unique du schéma actif.

## Données utilisées par les services du site

- formations : fiches de formation publiées, catégories, descriptions, durées, tarifs, dates, conditions et liens d'inscription.
- categories : libellés de catégories associés aux formations.
- centres : coordonnées et informations des centres publiés.
- formation_centres : association entre formations et centres.
- featured_formations : sélection et ordre des formations mises en avant.
- institution_content : présentation, slogan, domaines de formation et coordonnées institutionnelles.
- advantages : engagements ou avantages institutionnels publiés.
- announcements : annonces publiques dont le statut et les dates autorisent l'affichage.
- testimonials : témoignages publiables uniquement selon leur statut et le consentement enregistré.
- faq_items : questions et réponses institutionnelles publiées.
- site_settings : paramètres publics et coordonnées générales.
- contact_messages : messages transmis par le formulaire de contact.
- analytics_events : événements analytiques minimisés.
- admin_profiles et audit_logs : éléments de contrôle et de suivi administratif, selon les règles d'accès appliquées en base.

Cette liste décrit les ressources appelées par le code applicatif ; elle ne remplace pas l'inspection du schéma réel dans Supabase.

## Sécurité

- L'authentification administrative repose sur Supabase Auth.
- Les droits doivent être imposés par les politiques RLS côté base.
- Les visiteurs publics ne doivent lire que les contenus autorisés et publiés.
- Les clés secrètes et la clé service_role ne doivent jamais être exposées dans le frontend.
- Les journaux d'audit et les données administratives ne doivent pas être accessibles publiquement.