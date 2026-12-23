import { appConfig } from '../../app/config';
import type {
  AdvantageItem, Announcement, ContactSubmission, ContactSubmissionResult, FaqItem,
  Formation, FormationFilterParams, InstitutionInfo, Testimonial, TrainingCentre,
} from '../../types/domain';
import { buildWhatsappHref } from '../../utils/validation';
import type { CentreRepository, ContentRepository, FormationRepository } from '../interfaces';

type Row = Record<string, any>;

function apiUrl(table: string, query: Record<string, string> = {}): URL {
  if (!appConfig.supabaseUrl || !appConfig.supabaseAnonKey) {
    throw new Error('La connexion Supabase n’est pas configurée.');
  }
  const url = new URL(`/rest/v1/${table}`, appConfig.supabaseUrl);
  Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value));
  return url;
}

async function request<T>(table: string, query: Record<string, string> = {}, init?: RequestInit): Promise<T> {
  const url = apiUrl(table, query);
  const response = await fetch(url, {
    ...init,
    headers: {
      apikey: appConfig.supabaseAnonKey!,
      Authorization: `Bearer ${appConfig.supabaseAnonKey!}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) {
    const details = await response.text().catch(() => '');
    throw new Error(`Supabase (${table}) : ${response.status} ${details.slice(0, 240)}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function mapFormation(row: Row, featured: Map<string, Row>): Formation {
  const feature = featured.get(row.id);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.categories?.label ?? 'Formation professionnelle',
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    duration: row.duration,
    durationMonths: row.duration_months,
    tuitionLabel: row.tuition_label,
    tuitionAmountXof: row.tuition_amount_xof,
    registrationFeeXof: row.registration_fee_xof ?? 0,
    uniformFeeXof: row.uniform_fee_xof ?? 0,
    requiredLevel: row.required_level ?? '',
    requiredEquipment: row.required_equipment ?? '',
    additionalFees: Array.isArray(row.additional_fees)
      ? row.additional_fees
          .map((fee: Row) => ({
            label: String(fee.label ?? ''),
            amountXof: Number(fee.amount_xof ?? fee.amountXof ?? 0),
          }))
          .filter((fee: { label: string; amountXof: number }) =>
            fee.label.length > 0 && Number.isFinite(fee.amountXof),
          )
      : [],
    nextSessionDate: row.next_session_date ?? '',
    registrationDeadline: row.registration_deadline ?? '',
    centreIds: (row.formation_centres ?? []).map((item: Row) => item.centre_id),
    availability: row.availability,
    featured: Boolean(feature?.is_enabled),
    featuredOrder: feature?.display_order,
    imageUrl: row.image_url ?? '',
    imageAlt: row.image_alt ?? '',
    admissionRequirements: row.admission_requirements ?? [],
    objectives: row.objectives ?? [],
    scheduleSummary: row.schedule_summary ?? '',
    certificationLabel: row.certification_label ?? '',
    externalRegistrationSlug: row.slug,
    registrationUrl: row.registration_url ?? '',
  };
}

async function getFormationRows(): Promise<Formation[]> {
  const [rows, featureRows, settings] = await Promise.all([
    request<Row[]>('formations', { select: '*,categories(label),formation_centres(centre_id)', is_published: 'eq.true', order: 'title.asc' }),
    request<Row[]>('featured_formations', { select: 'formation_id,is_enabled,display_order', is_enabled: 'eq.true', order: 'display_order.asc' }),
    request<Row[]>('site_settings', { select: 'general_registration_url', id: 'eq.default', limit: '1' }),
  ]);
  const features = new Map(featureRows.map((row) => [row.formation_id, row]));
  const generalRegistrationUrl = settings[0]?.general_registration_url ?? appConfig.externalRegistrationBaseUrl;
  return rows.map((row) => mapFormation({
    ...row,
    registration_url: row.registration_url || generalRegistrationUrl || '',
  }, features));
}

export class SupabaseFormationRepository implements FormationRepository {
  async getAll(filters?: FormationFilterParams): Promise<Formation[]> {
    let rows = await getFormationRows();
    if (filters?.search?.trim()) {
      const term = filters.search.trim().toLocaleLowerCase('fr');
      rows = rows.filter((item) =>
        [item.title, item.category, item.shortDescription].some((value) => value.toLocaleLowerCase('fr').includes(term)),
      );
    }
    if (filters?.category && filters.category !== 'Toutes') rows = rows.filter((item) => item.category === filters.category);
    if (filters?.centreId && filters.centreId !== 'tous') rows = rows.filter((item) => item.centreIds.includes(filters.centreId!));
    if (filters?.availability && filters.availability !== 'Toutes') rows = rows.filter((item) => item.availability === filters.availability);
    return rows;
  }

  async getFeatured(): Promise<Formation[]> {
    return (await getFormationRows()).filter((item) => item.featured).sort((a, b) => (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999));
  }

  async getBySlug(slug: string): Promise<Formation | null> {
    return (await getFormationRows()).find((item) => item.slug === slug) ?? null;
  }

  async getByIds(ids: string[]): Promise<Formation[]> {
    const wanted = new Set(ids);
    return (await getFormationRows()).filter((item) => wanted.has(item.id));
  }

  async getByCentreId(centreId: string): Promise<Formation[]> {
    return (await getFormationRows()).filter((item) => item.centreIds.includes(centreId));
  }
}

export class SupabaseCentreRepository implements CentreRepository {
  private async rows(): Promise<TrainingCentre[]> {
    const rows = await request<Row[]>('centres', {
      select: '*,formation_centres(formation_id)',
      is_published: 'eq.true',
      order: 'name.asc',
    });
    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      city: row.city,
      district: row.district,
      address: row.address,
      phone: row.phone,
      whatsapp: row.whatsapp,
      email: row.email,
      openingHours: row.opening_hours,
      shortDescription: row.short_description,
      fullDescription: row.full_description,
      facilities: row.facilities ?? [],
      formationIds: (row.formation_centres ?? []).map((item: Row) => item.formation_id),
      mapCoordinates: { lat: row.latitude ?? 0, lng: row.longitude ?? 0 },
      accentTone: row.accent_tone,
      isMainCampus: row.is_main_campus,
    }));
  }

  async getAll(): Promise<TrainingCentre[]> { return this.rows(); }
  async getBySlug(slug: string): Promise<TrainingCentre | null> {
    return (await this.rows()).find((item) => item.slug === slug) ?? null;
  }
  async getByIds(ids: string[]): Promise<TrainingCentre[]> {
    const wanted = new Set(ids);
    return (await this.rows()).filter((item) => wanted.has(item.id));
  }
}

export class SupabaseContentRepository implements ContentRepository {
  async getInstitutionInfo(): Promise<InstitutionInfo> {
    const [content, settings] = await Promise.all([
      request<Row[]>('institution_content', { select: 'payload', is_published: 'eq.true', limit: '1' }),
      request<Row[]>('site_settings', { select: '*', id: 'eq.default', limit: '1' }),
    ]);
    if (!content[0]?.payload) {
      throw new Error('Les informations officielles de l’établissement ne sont pas encore publiées.');
    }
    const institution = content[0].payload as InstitutionInfo;
    const setting = settings[0];
    if (!setting) return institution;
    return {
      ...institution,
      generalRegistrationUrl: setting.general_registration_url || '',
      contact: {
        ...institution.contact,
        phone: setting.phone || institution.contact.phone,
        whatsapp: setting.whatsapp || institution.contact.whatsapp,
        whatsappHref: buildWhatsappHref(setting.whatsapp || institution.contact.whatsapp),
        email: setting.email || institution.contact.email,
        address: setting.address || institution.contact.address,
        hours: setting.opening_hours || institution.contact.hours,
      },
    };
  }

  async getAdvantages(): Promise<AdvantageItem[]> {
    const rows = await request<Row[]>('advantages', { select: '*', is_published: 'eq.true', order: 'sort_order.asc' });
    return rows.map((row) => ({
      id: row.id, index: String(row.sort_order).padStart(2, '0'),
      title: row.title, description: row.description, detailNote: row.detail_note,
    }));
  }

  async getAnnouncements(): Promise<Announcement[]> {
    const rows = await request<Row[]>('announcements', {
      select: '*', status: 'eq.publie', order: 'publish_date.desc',
      or: `(end_date.is.null,end_date.gte.${new Date().toISOString().slice(0, 10)})`,
    });
    return rows.map((row) => ({
      id: row.id, kind: row.kind, title: row.title, summary: row.summary,
      isoDate: row.publish_date,
      dateLabel: new Date(`${row.publish_date}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
      relatedPath: row.related_path ?? undefined, relatedLabel: row.related_label ?? undefined,
    }));
  }

  async getTestimonials(): Promise<Testimonial[]> {
    const rows = await request<Row[]>('testimonials', {
      select: '*', is_published: 'eq.true', consent_confirmed: 'eq.true', order: 'created_at.desc',
    });
    return rows.map((row) => ({
      id: row.id, authorName: row.author_name, role: row.role,
      programLabel: row.program_label, centreLabel: row.centre_label,
      quote: row.quote,
    }));
  }

  async getFaqItems(): Promise<FaqItem[]> {
    const rows = await request<Row[]>('faq_items', { select: '*', is_published: 'eq.true', order: 'sort_order.asc' });
    return rows.map((row) => ({
      id: row.id, category: row.category, question: row.question, answer: row.answer,
    }));
  }

  async submitContactMessage(payload: ContactSubmission): Promise<ContactSubmissionResult> {
    const rows = await request<Row[]>('contact_messages', { select: 'id,created_at' }, {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        full_name: payload.fullName.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        centre_id: payload.centreId || null,
        subject: payload.subject.trim(),
        message: payload.message.trim(),
      }),
    });
    const saved = rows[0];
    if (!saved) throw new Error('Le message n’a pas pu être confirmé par le serveur.');
    return {
      success: true,
      referenceId: `CPFPA-${String(saved.id).slice(0, 8).toUpperCase()}`,
      submittedAt: saved.created_at,
      mode: 'supabase',
    };
  }
}
