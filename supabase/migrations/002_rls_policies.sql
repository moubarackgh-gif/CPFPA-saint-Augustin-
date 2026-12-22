-- Règles de sécurité Row Level Security (RLS) — Institut Horizon Formation
-- Appliquées côté serveur / base de données pour garantir les autorisations réelles.

create or replace function public.is_authorized_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where user_id = auth.uid()
      and is_active = true
      and role in ('directeur_general', 'editeur_autorise')
  );
$$;

-- Activation RLS sur toutes les tables
alter table public.categories enable row level security;
alter table public.centres enable row level security;
alter table public.formations enable row level security;
alter table public.formation_centres enable row level security;
alter table public.featured_formations enable row level security;
alter table public.announcements enable row level security;
alter table public.site_settings enable row level security;
alter table public.admin_profiles enable row level security;
alter table public.analytics_events enable row level security;
alter table public.audit_logs enable row level security;

-- Lectures publiques (uniquement contenus publiés et non expirés)
create policy "Lecture publique categories" on public.categories for select using (true);
create policy "Lecture publique centres" on public.centres for select using (is_published = true);
create policy "Lecture publique formations" on public.formations for select using (is_published = true);
create policy "Lecture publique liaisons" on public.formation_centres for select using (true);
create policy "Lecture publique carrousel" on public.featured_formations for select using (is_enabled = true);
create policy "Lecture publique parametres" on public.site_settings for select using (true);
create policy "Lecture publique annonces publiees" on public.announcements
  for select using (
    status = 'publie'
    and (end_date is null or end_date >= current_date)
  );

-- Accès administrateur restreint (jamais de suppression globale de production)
create policy "Admin lecture annonces completes" on public.announcements
  for select using (public.is_authorized_admin());
create policy "Admin insertion annonces" on public.announcements
  for insert with check (public.is_authorized_admin());
create policy "Admin modification annonces" on public.announcements
  for update using (public.is_authorized_admin()) with check (public.is_authorized_admin());

-- Formations : mise à jour uniquement des champs métier autorisés via RPC ou rôle vérifié
create policy "Admin lecture formations" on public.formations
  for select using (public.is_authorized_admin());
create policy "Admin modification formations" on public.formations
  for update using (public.is_authorized_admin()) with check (public.is_authorized_admin());

create policy "Admin lecture carrousel" on public.featured_formations
  for select using (public.is_authorized_admin());
create policy "Admin modification carrousel" on public.featured_formations
  for update using (public.is_authorized_admin()) with check (public.is_authorized_admin());
create policy "Admin insertion carrousel" on public.featured_formations
  for insert with check (public.is_authorized_admin());

create policy "Admin modification parametres" on public.site_settings
  for update using (public.is_authorized_admin()) with check (public.is_authorized_admin());

-- Profils admin : lecture de son propre profil uniquement, aucune élévation de privilèges
create policy "Lecture propre profil admin" on public.admin_profiles
  for select using (user_id = auth.uid() and is_active = true);
-- Volontairement aucune politique UPDATE/INSERT/DELETE côté client pour empêcher l'auto-promotion

-- Statistiques : insertion publique anonyme possible, lecture réservée aux admins
create policy "Insertion publique analytics" on public.analytics_events
  for insert with check (true);
create policy "Admin lecture analytics" on public.analytics_events
  for select using (public.is_authorized_admin());

-- Historique d'audit : strictement immuable (ni UPDATE ni DELETE autorisés)
create policy "Admin insertion audit" on public.audit_logs
  for insert with check (public.is_authorized_admin());
create policy "Admin lecture audit" on public.audit_logs
  for select using (public.is_authorized_admin());
