import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SiteLayout } from '../components/layout/SiteLayout';
import { LinkButton } from '../components/ui/Button';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { HomePage } from '../modules/home/HomePage';
import { APP_ROUTES } from './routes';

// Chargement différé des modules secondaires et de l'administration (recharts + jspdf)
// afin de préserver la rapidité de la page d'accueil sur smartphones modestes.
const FormationsCatalogPage = lazy(() =>
  import('../modules/formations/FormationsCatalogPage').then((m) => ({
    default: m.FormationsCatalogPage,
  })),
);
const FormationDetailPage = lazy(() =>
  import('../modules/formations/FormationDetailPage').then((m) => ({
    default: m.FormationDetailPage,
  })),
);
const CentresListPage = lazy(() =>
  import('../modules/centres/CentresListPage').then((m) => ({
    default: m.CentresListPage,
  })),
);
const CentreDetailPage = lazy(() =>
  import('../modules/centres/CentreDetailPage').then((m) => ({
    default: m.CentreDetailPage,
  })),
);
const InstitutionPage = lazy(() =>
  import('../modules/institution/InstitutionPage').then((m) => ({
    default: m.InstitutionPage,
  })),
);
const ContactPage = lazy(() =>
  import('../modules/contact/ContactPage').then((m) => ({
    default: m.ContactPage,
  })),
);
const RegistrationDemoPage = lazy(() =>
  import('../modules/integrations/RegistrationDemoPage').then((m) => ({
    default: m.RegistrationDemoPage,
  })),
);
const AdministrationPage = lazy(() =>
  import('../modules/administration/AdministrationPage').then((m) => ({
    default: m.AdministrationPage,
  })),
);

function RouteLoadingFallback() {
  return (
    <div
      className="site-container py-24 text-center text-sm text-[var(--color-text-muted)]"
      role="status"
      aria-live="polite"
    >
      Chargement en cours…
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="site-container py-28 text-center space-y-5">
      <p className="text-sm font-semibold text-[var(--color-accent-700)] tabular-nums">404</p>
      <h1 className="font-display font-bold text-3xl text-[var(--color-brand-950)]">
        Page introuvable
      </h1>
      <p className="text-base text-[var(--color-text-secondary)] max-w-md mx-auto">
        L'adresse demandée ne correspond à aucune page du site de l'Institut Horizon Formation.
      </p>
      <div className="pt-2">
        <LinkButton to={APP_ROUTES.home} variant="primary" size="md">
          Revenir à l'accueil
        </LinkButton>
      </div>
    </div>
  );
}

export function AppRouter() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            {/* Espace privé du Directeur général, isolé et chargé à la demande */}
            <Route path={APP_ROUTES.directeurGeneral} element={<AdministrationPage />} />
            {/* Compatibilité avec les anciens favoris */}
            <Route path="/administration" element={<Navigate to={APP_ROUTES.directeurGeneral} replace />} />
            <Route path="/administrations" element={<Navigate to={APP_ROUTES.directeurGeneral} replace />} />

            {/* Site vitrine public */}
            <Route element={<SiteLayout />}>
              <Route path={APP_ROUTES.home} element={<HomePage />} />
              <Route path={APP_ROUTES.formations} element={<FormationsCatalogPage />} />
              <Route path="/formations/:slug" element={<FormationDetailPage />} />
              <Route path={APP_ROUTES.centres} element={<CentresListPage />} />
              <Route path="/centres/:slug" element={<CentreDetailPage />} />
              <Route path={APP_ROUTES.institution} element={<InstitutionPage />} />
              <Route path={APP_ROUTES.contact} element={<ContactPage />} />
              <Route path={APP_ROUTES.registrationDemo} element={<RegistrationDemoPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
