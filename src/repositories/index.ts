import { appConfig } from '../app/config';
import { DemoCentreRepository } from './demo/demoCentreRepository';
import { DemoContentRepository } from './demo/demoContentRepository';
import { DemoFormationRepository } from './demo/demoFormationRepository';
import type { CentreRepository, ContentRepository, FormationRepository } from './interfaces';
import {
  SupabaseCentreRepository,
  SupabaseContentRepository,
  SupabaseFormationRepository,
} from './supabase/supabaseRepositories.placeholder';

const useSupabase =
  appConfig.dataSource === 'supabase' &&
  Boolean(appConfig.supabaseUrl && appConfig.supabaseAnonKey);

export const formationRepository: FormationRepository = useSupabase
  ? new SupabaseFormationRepository()
  : new DemoFormationRepository();

export const centreRepository: CentreRepository = useSupabase
  ? new SupabaseCentreRepository()
  : new DemoCentreRepository();

export const contentRepository: ContentRepository = useSupabase
  ? new SupabaseContentRepository()
  : new DemoContentRepository();
