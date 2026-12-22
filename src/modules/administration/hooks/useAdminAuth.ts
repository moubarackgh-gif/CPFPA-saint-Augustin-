import { useCallback, useEffect, useState } from 'react';
import type { SupabaseAuthUser } from '../../../lib/supabaseClient';
import { supabaseClient } from '../../../lib/supabaseClient';
import type { AdminUser } from '../../../types/admin';

interface AdminProfileRow {
  user_id: string;
  full_name: string;
  email: string;
  role: AdminUser['role'];
  is_active: boolean;
  last_login_at: string | null;
}

function mapAdminUser(profile: AdminProfileRow, authUser: SupabaseAuthUser): AdminUser {
  return {
    id: profile.user_id,
    fullName: profile.full_name,
    email: profile.email,
    role: profile.role,
    roleLabel: profile.role === 'directeur_general' ? 'Directeur général' : 'Éditeur autorisé',
    mode: 'supabase',
    lastLoginAt: profile.last_login_at ?? authUser.last_sign_in_at ?? new Date().toISOString(),
  };
}

export function useAdminAuth() {
  const [authUser, setAuthUser] = useState<SupabaseAuthUser | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabaseClient) {
      setError('La connexion Supabase n’est pas configurée. Réessaie ultérieurement.');
      setLoading(false);
      return;
    }

    const { data } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user ?? null);
      if (!session) {
        setUser(null);
        setLoading(false);
      }
    });

    void supabaseClient.auth.getSession().then(({ data: sessionData, error: sessionError }) => {
      if (sessionError) {
        setError('Impossible de vérifier la session. Reconnecte-toi.');
        setLoading(false);
        return;
      }
      setAuthUser(sessionData.session?.user ?? null);
      if (!sessionData.session) setLoading(false);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;

    async function loadAuthorizedProfile() {
      if (!authUser || !supabaseClient) {
        setUser(null);
        if (!authUser) setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      const { data, error: profileError } = await supabaseClient
        .from('admin_profiles')
        .select('user_id,full_name,email,role,is_active,last_login_at')
        .eq('user_id', authUser.id)
        .maybeSingle();

      if (!active) return;
      const profile = data as AdminProfileRow | null;
      const emailMatches =
        Boolean(authUser.email) &&
        profile?.email?.toLocaleLowerCase() === authUser.email?.toLocaleLowerCase();

      if (profileError || !profile || !profile.is_active || !emailMatches) {
        await supabaseClient.auth.signOut();
        if (!active) return;
        setUser(null);
        setError(
          profileError
            ? 'La vérification des droits a échoué. Aucun accès administrateur n’a été accordé.'
            : 'Ce compte ne possède pas de droits administrateur actifs.',
        );
        setLoading(false);
        return;
      }

      setUser(mapAdminUser(profile, authUser));
      setLoading(false);
    }

    void loadAuthorizedProfile();
    return () => { active = false; };
  }, [authUser]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabaseClient) {
      setError('La connexion sécurisée n’est pas configurée sur ce site.');
      return;
    }
    setLoading(true);
    setError(null);
    const { error: signInError } = await supabaseClient.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInError) {
      setError('Adresse e-mail ou mot de passe incorrect.');
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    if (supabaseClient) await supabaseClient.auth.signOut();
    setAuthUser(null);
    setUser(null);
    setError(null);
    setLoading(false);
  }, []);

  return { user, loading, error, signIn, signOut };
}
