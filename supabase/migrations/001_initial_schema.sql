-- Migration initiale Supabase PostgreSQL — Institut Horizon Formation
-- Note sécurité : aucun mot de passe ni secret n'est stocké dans les tables métier.
-- L'authentification administrateur est gérée exclusivement par Supabase Auth (auth.users).

create extension if not exists "pgcrypto";

-- 1. Catégories de formation
create table if not exists public.categories (
  id text primary key,
  slug text not null unique,
  label text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Centres de formation
create table if not exists public.centres (
  id text primary key,
  slug text not null unique,
  name text not null,
  city text not null,
  district text not null,
  address text not null,
  phone text not null,
  whatsapp text not null,
  email text not null,
  opening_hours text not null,
  short_description text not null,
  full_description text not null,
  facilities text[] not null default '{}',
  latitude double precision,
  longitude double precision,
  accent_tone text not null default 'navy' check (accent_tone in ('navy', 'steel', 'amber')),
  is_main_campus boolean not null default false,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 3. Formations (séparation stricte entre contenu publié et brouillon)
create table if not exists public.formations (
  id text primary key,
  slug text not null unique,
  title text not null,
  category_id text not null references public.categories(id) on delete restrict,
  short_description text not null,
  full_description text not null,
  duration text not null,
  duration_months integer not null check (duration_months > 0),
  tuition_label text not null,
  tuition_amount_xof integer not null default 0 check (tuition_amount_xof >= 0),
  next_session_date text not null,
  registration_deadline text not null,
  availability text not null check (availability in ('Ouverte', 'Bientôt disponible', 'Complet')),
  registration_url text check (registration_url is null or registration_url ~* '^https?://'),
  image_url text not null,
  image_alt text not null,
  admission_requirements text[] not null default '{}',
  objectives text[] not null default '{}',
  schedule_summary text not null default '',
  certification_label text not null default '',
  draft_payload jsonb,
  is_published boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

-- 4. Table de liaison N-N : une formation peut être associée à plusieurs centres
create table if not exists public.formation_centres (
  formation_id text not null references public.formations(id) on delete cascade,
  centre_id text not null references public.centres(id) on delete cascade,
  primary key (formation_id, centre_id)
);

-- 5. Configuration du carrousel « Formations à la une »
create table if not exists public.featured_formations (
  formation_id text primary key references public.formations(id) on delete cascade,
  is_enabled boolean not null default true,
  display_order integer not null check (display_order >= 1),
  updated_at timestamptz not null default now()
);

-- 6. Annonces (brouillons invisibles des visiteurs publics)
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('Inscriptions', 'Rentrée', 'Échéance', 'Événement')),
  title text not null check (char_length(title) between 3 and 160),
  summary text not null check (char_length(summary) between 5 and 600),
  publish_date date not null default current_date,
  end_date date,
  status text not null default 'brouillon' check (status in ('brouillon', 'publie')),
  related_path text,
  related_label text,
  created_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 7. Paramètres publics autorisés (coordonnées, cadence carrousel, lien général d'inscription)
create table if not exists public.site_settings (
  id text primary key default 'default' check (id = 'default'),
  phone text not null,
  whatsapp text not null,
  email text not null,
  address text not null,
  opening_hours text not null,
  general_registration_url text not null check (general_registration_url ~* '^https?://'),
  carousel_interval_seconds integer not null default 15 check (carousel_interval_seconds between 15 and 20),
  external_api_connected boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

-- 8. Profils administrateurs (liés à auth.users, rôles strictement encadrés)
create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'editeur_autorise' check (role in ('directeur_general', 'editeur_autorise')),
  is_active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now()
);

-- 9. Événements d'analyse (collecte anonyme, lecture réservée aux administrateurs)
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('page_view', 'formation_view', 'registration_click', 'whatsapp_click', 'email_click')),
  path text not null,
  formation_slug text,
  device_kind text not null check (device_kind in ('Mobile', 'Ordinateur', 'Tablette')),
  approx_region text,
  occurred_at timestamptz not null default now()
);

create index if not exists idx_analytics_occurred_at on public.analytics_events (occurred_at desc);
create index if not exists idx_analytics_kind on public.analytics_events (kind);

-- 10. Historique d'audit immuable (insertion uniquement, ni modification ni suppression)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_name text not null,
  actor_email text not null,
  target text not null,
  action_type text not null,
  summary text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created_at on public.audit_logs (created_at desc);
