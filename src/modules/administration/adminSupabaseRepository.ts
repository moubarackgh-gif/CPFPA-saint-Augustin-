import { appConfig } from '../../app/config';
import { supabaseClient } from '../../lib/supabaseClient';
import type { AdminUser, AuditActionType, EditableFormationFields } from '../../types/admin';

export interface AdminFormationRow {
  id: string;
  slug: string;
  title: string;
  category_label: string;
  short_description: string;
  full_description: string;
  duration: string;
  duration_months: number;
  required_level: string;
  required_equipment: string;
  registration_fee_xof: number;
  uniform_fee_xof: number;
  additional_fees: Array<{ label: string; amount_xof: number }>;
  admission_requirements: string[];
  objectives: string[];
  schedule_summary: string;
  certification_label: string;
  image_url: string;
  image_alt: string;
  tuition_label: string;
  next_session_date: string;
  registration_deadline: string;
  availability: string;
  registration_url: string | null;
  is_published: boolean;
  draft_payload: Partial<EditableFormationFields> | null;
}

export interface AdminAnnouncementRow {
  id: string;
  kind: string;
  title: string;
  summary: string;
  publish_date: string;
  end_date: string | null;
  status: 'brouillon' | 'publie';
  related_path: string | null;
  related_label: string | null;
}

export interface AdminContactRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export interface AdminSettingsRow {
  id: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  opening_hours: string;
  general_registration_url: string;
  carousel_interval_seconds: number;
  external_api_connected: boolean;
}

export interface AdminCarouselRow {
  formation_id: string;
  is_enabled: boolean;
  display_order: number;
  formations?: { title: string; is_published: boolean } | null;
}

function endpoint(table: string, query: Record<string, string> = {}) {
  if (!appConfig.supabaseUrl || !appConfig.supabaseAnonKey) {
    throw new Error('La connexion Supabase n’est pas configurée.');
  }
  const url = new URL(`/rest/v1/${table}`, appConfig.supabaseUrl);
  Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value));
  return url;
}

async function adminRequest<T>(
  table: string,
  query: Record<string, string> = {},
  init: RequestInit = {},
): Promise<T> {
  if (!supabaseClient) throw new Error('La connexion Supabase est indisponible.');
  const { data, error } = await supabaseClient.auth.getSession();
  if (error || !data.session?.access_token) throw new Error('Session administrateur expirée. Reconnecte-toi.');

  const response = await fetch(endpoint(table, query), {
    ...init,
    headers: {
      apikey: appConfig.supabaseAnonKey!,
      Authorization: `Bearer ${data.session.access_token}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Enregistrement refusé (${response.status}) : ${detail.slice(0, 180)}`);
  }
  if (response.status === 204) return undefined as T;
  const raw = await response.text();
  return (raw ? JSON.parse(raw) : undefined) as T;
}

async function recordAudit(
  user: AdminUser,
  actionType: AuditActionType,
  target: string,
  summary: string,
) {
  await adminRequest('audit_logs', {}, {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      actor_user_id: user.id,
      actor_name: user.fullName,
      actor_email: user.email,
      target,
      action_type: actionType,
      summary,
    }),
  });
}

export interface AdminOverviewCounts {
  formations: number;
  publishedFormations: number;
  centres: number;
  messages: number;
  newMessages: number;
}

export async function getAdminOverviewCounts(): Promise<AdminOverviewCounts> {
  const [formations, centres, messages] = await Promise.all([
    adminRequest<Array<{ is_published: boolean }>>('formations', { select: 'is_published' }),
    adminRequest<Array<{ id: string }>>('centres', { select: 'id' }),
    adminRequest<Array<{ status: string }>>('contact_messages', { select: 'status' }),
  ]);
  return {
    formations: formations.length,
    publishedFormations: formations.filter((item) => item.is_published).length,
    centres: centres.length,
    messages: messages.length,
    newMessages: messages.filter((item) => item.status === 'nouveau').length,
  };
}

export async function listAdminFormations(): Promise<AdminFormationRow[]> {
  return adminRequest('formations', {
    select: 'id,slug,title,short_description,full_description,duration,duration_months,required_level,required_equipment,registration_fee_xof,uniform_fee_xof,additional_fees,admission_requirements,objectives,schedule_summary,certification_label,image_url,image_alt,tuition_label,next_session_date,registration_deadline,availability,registration_url,is_published,draft_payload,categories(label)',
    order: 'title.asc',
  }).then((rows: any[]) => rows.map((row) => ({
    ...row,
    category_label: row.categories?.label ?? 'Formation',
  })));
}

export async function saveFormationDraft(
  id: string,
  title: string,
  fields: EditableFormationFields,
  user: AdminUser,
) {
  await adminRequest('formations', { id: `eq.${id}` }, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ draft_payload: fields, updated_by: user.id }),
  });
  await recordAudit(user, 'brouillon', title, 'Brouillon de formation enregistré dans Supabase.');
}

function lines(value?: string) {
  return (value ?? '').split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

function parseAdditionalFees(value?: string) {
  return lines(value).flatMap((line) => {
    const [label, amount] = line.split('|');
    const amountXof = Number((amount ?? '').replace(/[^0-9]/g, ''));
    return label?.trim() && Number.isFinite(amountXof) && amountXof >= 0
      ? [{ label: label.trim(), amount_xof: amountXof }]
      : [];
  });
}

export async function publishFormation(
  id: string,
  title: string,
  fields: EditableFormationFields,
  user: AdminUser,
) {
  await adminRequest('formations', { id: `eq.${id}` }, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      title: fields.title?.trim(),
      short_description: fields.shortDescription,
      full_description: fields.fullDescription ?? '',
      required_level: fields.requiredLevel ?? '',
      required_equipment: fields.requiredEquipment ?? '',
      registration_fee_xof: fields.registrationFeeXof ?? 0,
      uniform_fee_xof: fields.uniformFeeXof ?? 0,
      additional_fees: parseAdditionalFees(fields.additionalFeesText),
      admission_requirements: lines(fields.admissionRequirementsText),
      objectives: lines(fields.objectivesText),
      schedule_summary: fields.scheduleSummary ?? '',
      certification_label: fields.certificationLabel ?? '',
      image_url: fields.imageUrl ?? '',
      image_alt: fields.imageAlt ?? '',
      duration: fields.duration,
      duration_months: fields.durationMonths,
      tuition_label: fields.tuitionLabel,
      next_session_date: fields.nextSessionDate,
      registration_deadline: fields.registrationDeadline,
      availability: fields.availability,
      registration_url: fields.registrationUrl || null,
      draft_payload: null,
      is_published: true,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    }),
  });
  await recordAudit(user, 'publication', title, 'Modifications de formation publiées dans Supabase.');
}

export async function listAdminAnnouncements(): Promise<AdminAnnouncementRow[]> {
  return adminRequest('announcements', {
    select: 'id,kind,title,summary,publish_date,end_date,status,related_path,related_label',
    order: 'publish_date.desc',
  });
}

export async function saveAdminAnnouncement(
  announcement: Omit<AdminAnnouncementRow, 'id'> & { id?: string },
  user: AdminUser,
) {
  const payload = { ...announcement, created_by: user.id, updated_at: new Date().toISOString() };
  if (announcement.id) {
    await adminRequest('announcements', { id: `eq.${announcement.id}` }, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify(payload),
    });
  } else {
    const { id: _ignored, ...insert } = payload as typeof payload & { id?: string };
    await adminRequest('announcements', {}, {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify(insert),
    });
  }
  await recordAudit(user, 'annonce', announcement.title, 'Annonce enregistrée dans Supabase.');
}

export async function listAdminContacts(): Promise<AdminContactRow[]> {
  return adminRequest('contact_messages', {
    select: 'id,full_name,email,phone,subject,message,status,created_at',
    order: 'created_at.desc',
  });
}

export async function updateAdminContactStatus(id: string, status: string, user: AdminUser) {
  await adminRequest('contact_messages', { id: `eq.${id}` }, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ status }),
  });
  await recordAudit(user, 'coordonnees', `Message ${id.slice(0, 8)}`, `Statut du message modifié : ${status}.`);
}

export async function getAdminSettings(): Promise<AdminSettingsRow> {
  const rows = await adminRequest<AdminSettingsRow[]>('site_settings', {
    select: 'id,phone,whatsapp,email,address,opening_hours,general_registration_url,carousel_interval_seconds,external_api_connected',
    id: 'eq.default',
    limit: '1',
  });
  return rows[0] ?? {
    id: 'default', phone: '', whatsapp: '', email: '', address: '',
    opening_hours: '', general_registration_url: '',
    carousel_interval_seconds: 3, external_api_connected: false,
  };
}

export async function saveAdminSettings(
  settings: Omit<AdminSettingsRow, 'id' | 'external_api_connected'>,
  user: AdminUser,
) {
  await adminRequest('site_settings', { on_conflict: 'id' }, {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ id: 'default', ...settings, updated_by: user.id, updated_at: new Date().toISOString() }),
  });
  await recordAudit(user, 'coordonnees', 'Paramètres du site', 'Coordonnées et réglages généraux enregistrés dans Supabase.');
}

export async function listAdminCarousel(): Promise<AdminCarouselRow[]> {
  return adminRequest('featured_formations', {
    select: 'formation_id,is_enabled,display_order,formations(title,is_published)',
    order: 'display_order.asc',
  });
}

export async function saveAdminCarousel(
  items: Array<{ formation_id: string; is_enabled: boolean; display_order: number }>,
  intervalSeconds: number,
  user: AdminUser,
) {
  if (items.length) {
    await adminRequest('featured_formations', { on_conflict: 'formation_id' }, {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(items),
    });
  }
  const current = await getAdminSettings();
  await adminRequest('site_settings', { on_conflict: 'id' }, {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      ...current,
      id: 'default',
      carousel_interval_seconds: Math.min(5, Math.max(1, intervalSeconds)),
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    }),
  });
  await recordAudit(user, 'carrousel', 'Carrousel des formations', 'Ordre, visibilité et cadence enregistrés dans Supabase.');
}

export interface NewAdminFormation {
  title: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  duration: string;
  durationMonths: number;
  tuitionLabel: string;
  tuitionAmountXof: number;
  availability: 'Ouverte' | 'Bientôt disponible' | 'Complet';
}

function slugify(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
}

export async function createAdminFormation(input: NewAdminFormation, user: AdminUser) {
  const categorySlug = slugify(input.category);
  const titleSlug = slugify(input.title);
  if (!categorySlug || !titleSlug) throw new Error('Le titre et la catégorie doivent être renseignés.');

  const categories = await adminRequest<Array<{ id: string }>>('categories', { on_conflict: 'slug' }, {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify({ id: categorySlug, slug: categorySlug, label: input.category.trim() }),
  });
  const categoryId = categories[0]?.id ?? categorySlug;
  const slug = `${titleSlug}-${Date.now().toString(36)}`;
  const id = slug;

  await adminRequest('formations', {}, {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      id, slug, title: input.title.trim(), category_id: categoryId,
      short_description: input.shortDescription.trim(),
      full_description: input.fullDescription.trim(),
      duration: input.duration.trim(), duration_months: input.durationMonths,
      tuition_label: input.tuitionLabel.trim(), tuition_amount_xof: input.tuitionAmountXof,
      next_session_date: '', registration_deadline: '',
      availability: input.availability, registration_url: null,
      image_url: '', image_alt: '', admission_requirements: [], objectives: [],
      schedule_summary: '', certification_label: '',
      is_published: false, updated_by: user.id,
    }),
  });
  await recordAudit(user, 'brouillon', input.title, 'Nouvelle fiche de formation créée en brouillon non publiée.');
  return id;
}

export async function saveGeneralRegistrationUrl(url: string, user: AdminUser) {
  const current = await getAdminSettings();
  await saveAdminSettings({
    phone: current.phone, whatsapp: current.whatsapp, email: current.email,
    address: current.address, opening_hours: current.opening_hours,
    general_registration_url: url,
    carousel_interval_seconds: current.carousel_interval_seconds,
  }, user);
  await recordAudit(user, 'lien_inscription', 'Lien général d’inscription', 'Lien de redirection général mis à jour.');
}

export async function saveFormationRegistrationUrl(
  id: string,
  title: string,
  url: string,
  user: AdminUser,
) {
  await adminRequest('formations', { id: `eq.${id}` }, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ registration_url: url || null, updated_by: user.id, updated_at: new Date().toISOString() }),
  });
  await recordAudit(user, 'lien_inscription', title, 'Lien d’inscription spécifique mis à jour.');
}

export async function listAdminAuditLogs() {
  return adminRequest<Array<{
    id: string; actor_name: string; actor_email: string; target: string;
    action_type: string; summary: string; created_at: string;
  }>>('audit_logs', {
    select: 'id,actor_name,actor_email,target,action_type,summary,created_at',
    order: 'created_at.desc',
    limit: '250',
  });
}
