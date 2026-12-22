import { appConfig } from '../app/config';

export interface SupabaseAuthUser {
  id: string;
  email?: string;
  last_sign_in_at?: string;
}

interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: SupabaseAuthUser;
}

type AuthListener = (event: string, session: AuthSession | null) => void;

const STORAGE_KEY = 'cpfpa_admin_auth_session';

function decodeJwtPayload(token: string): Record<string, unknown> {
  try {
    const payload = token.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/');
    if (!payload) return {};
    return JSON.parse(atob(payload.padEnd(Math.ceil(payload.length / 4) * 4, '=')));
  } catch {
    return {};
  }
}

function createSupabaseRestClient(url: string, publishableKey: string) {
  let session: AuthSession | null = null;
  const listeners = new Set<AuthListener>();

  function readStoredSession(): AuthSession | null {
    if (session) return session;
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      session = raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      session = null;
    }
    return session;
  }

  function saveSession(next: AuthSession | null) {
    session = next;
    try {
      if (next) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Le stockage de session peut être indisponible : l'accès reste en mémoire.
    }
    listeners.forEach((listener) => listener(next ? 'SIGNED_IN' : 'SIGNED_OUT', next));
  }

  async function rawRequest(path: string, init: RequestInit = {}, token?: string) {
    const response = await fetch(`${url}${path}`, {
      ...init,
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${token ?? readStoredSession()?.access_token ?? publishableKey}`,
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message =
        typeof body.msg === 'string' ? body.msg :
        typeof body.message === 'string' ? body.message :
        typeof body.error_description === 'string' ? body.error_description :
        typeof body.error === 'string' ? body.error :
        'La requête sécurisée a échoué.';
      throw new Error(message);
    }
    return body;
  }

  async function refreshSession(): Promise<AuthSession | null> {
    const current = readStoredSession();
    if (!current) return null;
    if (current.expires_at > Math.floor(Date.now() / 1000) + 45) return current;

    try {
      const refreshed = await rawRequest(
        '/auth/v1/token?grant_type=refresh_token',
        { method: 'POST', body: JSON.stringify({ refresh_token: current.refresh_token }) },
        publishableKey,
      );
      const next: AuthSession = {
        access_token: refreshed.access_token,
        refresh_token: refreshed.refresh_token,
        expires_at: refreshed.expires_at ?? Math.floor(Date.now() / 1000) + (refreshed.expires_in ?? 3600),
        user: refreshed.user,
      };
      saveSession(next);
      listeners.forEach((listener) => listener('TOKEN_REFRESHED', next));
      return next;
    } catch {
      saveSession(null);
      return null;
    }
  }

  async function authenticatedRequest(path: string, init: RequestInit = {}) {
    const current = await refreshSession();
    if (!current) throw new Error('Session expirée. Reconnecte-toi.');
    return rawRequest(path, init, current.access_token);
  }

  const auth = {
    async getSession() {
      const current = await refreshSession();
      return { data: { session: current }, error: null };
    },

    onAuthStateChange(callback: AuthListener) {
      listeners.add(callback);
      queueMicrotask(() => callback('INITIAL_SESSION', readStoredSession()));
      return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } };
    },

    async signInWithPassword({ email, password }: { email: string; password: string }) {
      try {
        const result = await rawRequest(
          '/auth/v1/token?grant_type=password',
          { method: 'POST', body: JSON.stringify({ email, password }) },
          publishableKey,
        );
        const next: AuthSession = {
          access_token: result.access_token,
          refresh_token: result.refresh_token,
          expires_at: result.expires_at ?? Math.floor(Date.now() / 1000) + (result.expires_in ?? 3600),
          user: result.user,
        };
        saveSession(next);
        return { data: { user: next.user, session: next }, error: null };
      } catch (error) {
        return { data: { user: null, session: null }, error: error as Error };
      }
    },

    async signOut() {
      const current = await refreshSession();
      if (current) {
        try {
          await rawRequest('/auth/v1/logout', { method: 'POST' }, current.access_token);
        } catch {
          // La session locale est tout de même supprimée en cas d'erreur réseau.
        }
      }
      saveSession(null);
      return { error: null };
    },

    mfa: {
      async getAuthenticatorAssuranceLevel() {
        const current = await refreshSession();
        const payload = current ? decodeJwtPayload(current.access_token) : {};
        const level = payload.aal === 'aal2' ? 'aal2' : 'aal1';
        return { data: { currentLevel: level, nextLevel: level }, error: null };
      },

      async listFactors() {
        try {
          const result = await authenticatedRequest('/auth/v1/factors');
          const all = Array.isArray(result.all) ? result.all : [];
          const totp = Array.isArray(result.totp) ? result.totp : all.filter((factor: any) => factor.factor_type === 'totp');
          return { data: { all, totp }, error: null };
        } catch (error) {
          return { data: { all: [], totp: [] }, error: error as Error };
        }
      },

      async enroll({ factorType, friendlyName }: { factorType: 'totp'; friendlyName: string }) {
        try {
          const data = await authenticatedRequest('/auth/v1/factors', {
            method: 'POST',
            body: JSON.stringify({ factor_type: factorType, friendly_name: friendlyName }),
          });
          return { data, error: null };
        } catch (error) {
          return { data: null, error: error as Error };
        }
      },

      async unenroll({ factorId }: { factorId: string }) {
        try {
          await authenticatedRequest(`/auth/v1/factors/${encodeURIComponent(factorId)}`, { method: 'DELETE' });
          return { data: {}, error: null };
        } catch (error) {
          return { data: null, error: error as Error };
        }
      },

      async challenge({ factorId }: { factorId: string }) {
        try {
          const data = await authenticatedRequest(
            `/auth/v1/factors/${encodeURIComponent(factorId)}/challenge`,
            { method: 'POST', body: JSON.stringify({}) },
          );
          return { data, error: null };
        } catch (error) {
          return { data: null, error: error as Error };
        }
      },

      async verify({ factorId, challengeId, code }: { factorId: string; challengeId: string; code: string }) {
        try {
          const data = await authenticatedRequest(
            `/auth/v1/factors/${encodeURIComponent(factorId)}/verify`,
            { method: 'POST', body: JSON.stringify({ challenge_id: challengeId, code }) },
          );
          if (data.access_token && data.refresh_token) {
            saveSession({
              access_token: data.access_token,
              refresh_token: data.refresh_token,
              expires_at: data.expires_at ?? Math.floor(Date.now() / 1000) + (data.expires_in ?? 3600),
              user: data.user ?? readStoredSession()?.user ?? { id: '' },
            });
          }
          return { data, error: null };
        } catch (error) {
          return { data: null, error: error as Error };
        }
      },
    },
  };

  return {
    auth,
    from(table: string) {
      let query = '';
      return {
        select(columns: string) {
          query = `select=${encodeURIComponent(columns)}`;
          return this;
        },
        eq(column: string, value: string) {
          query += `&${encodeURIComponent(column)}=eq.${encodeURIComponent(value)}`;
          return this;
        },
        async maybeSingle() {
          try {
            const rows = await authenticatedRequest(`/rest/v1/${encodeURIComponent(table)}?${query}`);
            return { data: Array.isArray(rows) ? rows[0] ?? null : rows, error: null };
          } catch (error) {
            return { data: null, error: error as Error };
          }
        },
      };
    },
  };
}

/**
 * Client Auth REST : clé publishable uniquement et session isolée à l'onglet.
 * Aucun secret/service_role n'est livré au navigateur.
 */
export const supabaseClient =
  appConfig.supabaseUrl && appConfig.supabaseAnonKey
    ? createSupabaseRestClient(appConfig.supabaseUrl, appConfig.supabaseAnonKey)
    : null;
