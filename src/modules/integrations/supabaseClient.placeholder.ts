import { appConfig } from '../../app/config';

export interface SupabaseConnectionDescriptor {
  isConfigured: boolean;
  urlDefined: boolean;
  anonKeyDefined: boolean;
  targetTables: string[];
}

export function getSupabaseConnectionDescriptor(): SupabaseConnectionDescriptor {
  return {
    isConfigured: Boolean(appConfig.supabaseUrl && appConfig.supabaseAnonKey),
    urlDefined: Boolean(appConfig.supabaseUrl),
    anonKeyDefined: Boolean(appConfig.supabaseAnonKey),
    targetTables: [
      'institutions',
      'centres',
      'formations',
      'formation_centres',
      'announcements',
      'testimonials',
      'faq_items',
      'contact_messages',
    ],
  };
}
