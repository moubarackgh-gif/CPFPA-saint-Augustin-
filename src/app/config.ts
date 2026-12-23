import type {
  AppEnvironment,
  AppRuntimeConfig,
  ConfigurationStatus,
  DataSourceMode,
} from '../types/config';

const rawEnv = (import.meta.env.VITE_APP_ENV ?? '').trim();
const appEnv: AppEnvironment =
  rawEnv === 'production' || rawEnv === 'development' || rawEnv === 'demo'
    ? rawEnv
    : import.meta.env.PROD
      ? 'production'
      : 'development';

const rawInterval = Number(import.meta.env.VITE_CAROUSEL_INTERVAL_SECONDS);
const clampedInterval =
  Number.isFinite(rawInterval) && rawInterval >= 1 && rawInterval <= 5
    ? rawInterval
    : 3;

const rawDataSource = (import.meta.env.VITE_DATA_SOURCE ?? '').trim();
const dataSource: DataSourceMode =
  rawDataSource === 'supabase' || import.meta.env.PROD ? 'supabase' : 'demo';

const externalUrl = (import.meta.env.VITE_REGISTRATION_PLATFORM_URL ?? '').trim();
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim() || undefined;
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim() || undefined;

export const appConfig: AppRuntimeConfig = {
  appEnv,
  dataSource,
  showTestimonialsSection: import.meta.env.VITE_SHOW_TESTIMONIALS !== 'false',
  carouselDefaultIntervalSeconds: clampedInterval,
  carouselMaxIntervalSeconds: 5,
  externalRegistrationEnabled: externalUrl.length > 0,
  externalRegistrationBaseUrl:
    externalUrl || 'https://inscription-demo.horizon-formation.example',
  externalRegistrationApiEnabled: import.meta.env.VITE_REGISTRATION_API_ENABLED === 'true',
  supabaseUrl,
  supabaseAnonKey,
  analyticsEnabled: import.meta.env.VITE_ANALYTICS_ENABLED === 'true',
  // Modules prévus pour les versions 2 à 5 (désactivés dans la V1)
  featureFlags: {
    learnerPortal: false,
    onlineCourses: false,
    pedagogicalManagement: false,
    additionalServices: false,
  },
};

export function getConfigurationStatus(): ConfigurationStatus {
  const supabaseReady = Boolean(appConfig.supabaseUrl && appConfig.supabaseAnonKey);
  const warnings: string[] = [];

  if (appConfig.dataSource === 'supabase' && !supabaseReady) {
    warnings.push(
      'VITE_DATA_SOURCE est défini sur "supabase", mais VITE_SUPABASE_URL ou VITE_SUPABASE_PUBLISHABLE_KEY est manquant. Le site bascule en mode démonstration.',
    );
  }

  if (appConfig.appEnv === 'production' && !supabaseReady) {
    warnings.push(
      'Environnement déclaré en production sans configuration Supabase : ne publiez pas de données fictives comme données officielles.',
    );
  }

  if (appConfig.appEnv === 'production' && !appConfig.externalRegistrationEnabled) {
    warnings.push(
      'VITE_REGISTRATION_PLATFORM_URL n’est pas configuré : les boutons d’inscription pointent vers la page de démonstration.',
    );
  }

  return {
    mode: appConfig.appEnv,
    supabaseReady,
    usingDemoData: !supabaseReady || appConfig.dataSource === 'demo',
    warnings,
  };
}
