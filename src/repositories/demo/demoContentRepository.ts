import { DEMO_FAQ } from '../../data/demo/faq';
import { DEMO_ADVANTAGES, DEMO_INSTITUTION } from '../../data/demo/institution';
import { DEMO_TESTIMONIALS } from '../../data/demo/testimonials';
import type {
  AdvantageItem,
  Announcement,
  ContactSubmission,
  ContactSubmissionResult,
  FaqItem,
  InstitutionInfo,
  Testimonial,
} from '../../types/domain';
import { buildWhatsappHref } from '../../utils/validation';
import type { ContentRepository } from '../interfaces';
import { getDemoStore } from './demoStore';

function formatFrenchDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export class DemoContentRepository implements ContentRepository {
  async getInstitutionInfo(): Promise<InstitutionInfo> {
    const { settings } = getDemoStore();
    return {
      ...DEMO_INSTITUTION,
      contact: {
        phone: settings.phone,
        whatsapp: settings.whatsapp,
        whatsappHref: buildWhatsappHref(settings.whatsapp),
        email: settings.email,
        address: settings.address,
        hours: settings.hours,
      },
    };
  }

  async getAdvantages(): Promise<AdvantageItem[]> {
    return [...DEMO_ADVANTAGES];
  }

  async getAnnouncements(): Promise<Announcement[]> {
    const todayIso = new Date().toISOString().slice(0, 10);
    const { announcements } = getDemoStore();

    // Les visiteurs publics ne voient jamais les brouillons ni les annonces expirées
    return announcements
      .filter((item) => item.status === 'publie')
      .filter((item) => !item.endDate || item.endDate >= todayIso)
      .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
      .map((item) => ({
        id: item.id,
        kind: item.kind,
        title: item.title,
        summary: item.summary,
        dateLabel: formatFrenchDate(item.publishDate),
        isoDate: item.publishDate,
        relatedPath: item.relatedPath,
        relatedLabel: item.relatedLabel,
      }));
  }

  async getTestimonials(): Promise<Testimonial[]> {
    return [...DEMO_TESTIMONIALS];
  }

  async getFaqItems(): Promise<FaqItem[]> {
    return [...DEMO_FAQ];
  }

  async submitContactMessage(_payload: ContactSubmission): Promise<ContactSubmissionResult> {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return {
      success: true,
      referenceId: `IHF-DEMO-${randomSuffix}`,
      submittedAt: new Date().toISOString(),
      mode: 'demo',
    };
  }
}
