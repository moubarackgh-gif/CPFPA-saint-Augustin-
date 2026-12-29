import type { NavItem } from '../types/navigation';
import { appConfig } from './config';
import { sanitizeExternalUrl } from '../utils/validation';

export const APP_ROUTES = {
  home: '/',
  formations: '/formations',
  formationDetail: (slug: string) => `/formations/${slug}`,
  centres: '/centres',
  centreDetail: (slug: string) => `/centres/${slug}`,
  institution: '/etablissement',
  contact: '/contact',
  assistant: '/assistant',
  directeurGeneral: '/directeurgénéral',
} as const;

export const MAIN_NAV_ITEMS: NavItem[] = [
  { label: 'Accueil', to: APP_ROUTES.home, exact: true },
  { label: 'Formations', to: APP_ROUTES.formations },
  { label: 'Nos centres', to: APP_ROUTES.centres },
  { label: "L'établissement", to: APP_ROUTES.institution },
  { label: 'Contact', to: APP_ROUTES.contact },
];

export function buildRegistrationHref(
  formationSlug?: string,
  centreId?: string,
  registrationUrl?: string,
): string {
  const configuredUrl = registrationUrl?.trim()
    || (appConfig.externalRegistrationEnabled ? appConfig.externalRegistrationBaseUrl : '');
  const safeUrl = sanitizeExternalUrl(configuredUrl);

  if (safeUrl) {
    const target = new URL(safeUrl);
    if (formationSlug) target.searchParams.set('formation', formationSlug);
    if (centreId) target.searchParams.set('centre', centreId);
    return target.toString();
  }

  const params = new URLSearchParams();
  if (formationSlug) params.set('formation', formationSlug);
  if (centreId) params.set('centre', centreId);
  const query = params.toString();
  return query ? `${APP_ROUTES.contact}?${query}` : APP_ROUTES.contact;
}
