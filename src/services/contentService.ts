import { contentRepository } from '../repositories';
import type {
  AdvantageItem,
  Announcement,
  FaqItem,
  InstitutionInfo,
  Testimonial,
} from '../types/domain';

export const contentService = {
  getInstitution(): Promise<InstitutionInfo> {
    return contentRepository.getInstitutionInfo();
  },
  getAdvantages(): Promise<AdvantageItem[]> {
    return contentRepository.getAdvantages();
  },
  getAnnouncements(): Promise<Announcement[]> {
    return contentRepository.getAnnouncements();
  },
  getTestimonials(): Promise<Testimonial[]> {
    return contentRepository.getTestimonials();
  },
  getFaq(): Promise<FaqItem[]> {
    return contentRepository.getFaqItems();
  },
};
