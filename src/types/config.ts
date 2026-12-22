export type DataSourceMode = 'demo' | 'supabase';
export type AppEnvironment = 'development' | 'demo' | 'production';

export interface FutureModuleFlags {
  learnerPortal: boolean; // Version 2
  onlineCourses: boolean; // Version 3
  pedagogicalManagement: boolean; // Version 4
  additionalServices: boolean; // Version 5
}

export interface AppRuntimeConfig {
  appEnv: AppEnvironment;
  dataSource: DataSourceMode;
  showTestimonialsSection: boolean;
  carouselDefaultIntervalSeconds: number;
  carouselMaxIntervalSeconds: number;
  externalRegistrationEnabled: boolean;
  externalRegistrationBaseUrl: string;
  externalRegistrationApiEnabled: boolean;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  analyticsEnabled: boolean;
  featureFlags: FutureModuleFlags;
}

export interface ConfigurationStatus {
  mode: AppEnvironment;
  supabaseReady: boolean;
  usingDemoData: boolean;
  warnings: string[];
}
