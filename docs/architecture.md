# Architecture technique — Institut Horizon Formation

## Principes directeurs

- **Monolithe modulaire** : séparation claire par domaine fonctionnel sans sur-ingénierie microservices.
- **Aucune dépendance circulaire** : les flux suivent strictement le sens `modules / UI → services → repositories → données`.
- **Découplage total de la source de données** : les composants React consomment uniquement les services et interfaces de dépôts (`src/repositories/interfaces.ts`), permettant de remplacer le mode local par Supabase sans réécrire l’interface.
- **Chargement progressif** : les pages secondaires et le back-office administratif (contenant `recharts` et `jspdf`) sont chargés via `React.lazy` afin de garder la page d’accueil légère sur smartphones modestes.

## Organisation du dépôt

```
src/
  app/                # Routeur (lazy loading), constantes de routes, configuration et diagnostics
  components/
    layout/           # Header (3 zones, menu mobile), Footer (coordonnées live, mentions légales), SiteLayout
    ui/               # Button, ImageWithFallback, SectionHeader, Accordion, Breadcrumb, CentreArtwork, ErrorBoundary
  hooks/              # useDocumentMeta (SEO dynamique, OpenGraph, canonical, noindex admin)
  modules/
    home/             # Page d'accueil, Hero, Carrousel horizontal (800 ms, 15–20 s), Pôle auto-école, FAQ
    formations/       # Catalogue filtrable et fiche détaillée partageable
    centres/          # Liste et fiches individuelles des trois centres
    institution/      # Mission, vision, approche pédagogique et domaines
    contact/          # Formulaire validé (simulation locale en V1) et annuaire des centres
    administration/   # Espace privé (9 sections : tableau de bord, stats, formations, carrousel, coordonnées, annonces, liens, historique, paramètres)
    analytics/        # Suivi non bloquant des événements et export PDF mensuel (jsPDF)
    integrations/     # Redirecteur d'inscription validé, partage WhatsApp, descripteur Supabase
  repositories/       # Interfaces stables + implémentations demo/ et placeholders supabase/
  services/           # Façades métier (formations, centres, contenus, contact)
  styles/             # Variables de design centralisées (tokens.css) et animations du carrousel (carousel.css)
  types/              # Contrats TypeScript (domain, admin, config, navigation)
  utils/              # Validation stricte des URL, e-mails, téléphones, durées carrousel
  data/demo/          # Jeux de données fictifs explicitement séparés
public/
  _redirects          # Fallback SPA pour Cloudflare Pages
  _headers            # En-têtes de sécurité, no-store sur /administration, cache long des assets
  robots.txt          # Bloque l'indexation de /administration et /inscription-demo
  sitemap.xml         # Plan des pages publiques
supabase/
  migrations/         # Scripts SQL versionnés (schéma + RLS)
  seed.sql            # Données d'initialisation fictives
tests/
  non-regression.ts   # Suite de tests exécutable via npm test
```

## Gestion des modules futurs (Feature Flags)

`src/app/config.ts` centralise les drapeaux d’activation (`featureFlags`) des versions futures :

- `learnerPortal` (V2)
- `onlineCourses` (V3)
- `pedagogicalManagement` (V4)
- `additionalServices` (V5)

Tous sont à `false` dans cette première version.

## Flux de redirection vers la plateforme d’inscription

1. Le visiteur clique sur « S’inscrire ».
2. `registerClickAndResolve()` identifie la formation et le centre.
3. Un clic d’intention est enregistré dans un bloc `try/catch` (une panne d’analyse ne bloque jamais la redirection).
4. L’URL spécifique de la formation est vérifiée (`http:` ou `https:`) ; en son absence, le lien général officiel est utilisé en repli.
5. En mode démonstration, la page `/inscription-demo` s’affiche avec le détail de la résolution.
