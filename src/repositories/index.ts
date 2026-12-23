import { SupabaseCentreRepository, SupabaseContentRepository, SupabaseFormationRepository } from './supabase/supabaseRepositories';

// Le site officiel utilise exclusivement les données publiées dans Supabase.
// En cas d'indisponibilité, aucune donnée fictive n'est affichée.
export const formationRepository = new SupabaseFormationRepository();
export const centreRepository = new SupabaseCentreRepository();
export const contentRepository = new SupabaseContentRepository();
