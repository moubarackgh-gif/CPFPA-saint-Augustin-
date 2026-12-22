import { createClient } from '@supabase/supabase-js';
import { appConfig } from '../app/config';

/**
 * Client public uniquement : la clé publishable peut être exposée au navigateur.
 * La session d'administration reste limitée à l'onglet via sessionStorage.
 * Aucune clé service_role/secret n'est utilisée côté client.
 */
export const supabaseClient =
  appConfig.supabaseUrl && appConfig.supabaseAnonKey
    ? createClient(appConfig.supabaseUrl, appConfig.supabaseAnonKey, {
        auth: {
          storage: typeof window !== 'undefined' ? window.sessionStorage : undefined,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      })
    : null;
