import { contentRepository } from '../repositories';
import type { ContactSubmission, ContactSubmissionResult } from '../types/domain';

export const contactService = {
  send(payload: ContactSubmission): Promise<ContactSubmissionResult> {
    return contentRepository.submitContactMessage(payload);
  },
};
