import { DEMO_INSTITUTION } from '../../data/demo/institution';
import { buildWhatsappHref } from '../../utils/validation';

export function getPublicSiteOrigin(): string {
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin;
  }
  return 'https://horizon-formation.example';
}

export function buildFormationPublicUrl(slug: string): string {
  return `${getPublicSiteOrigin()}/formations/${encodeURIComponent(slug)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Continue avec le fallback classique
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function buildSiteWhatsappShareUrl(customMessage?: string): string {
  const url = getPublicSiteOrigin();
  const text =
    customMessage ??
    `Découvrez les formations de l'${DEMO_INSTITUTION.name} (auto-école, délégué médical, préformation, parascolaire, gestion) : ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildFormationWhatsappShareUrl(title: string, slug: string, duration: string): string {
  const url = buildFormationPublicUrl(slug);
  const text = `Formation « ${title} » (${duration}) à l'${DEMO_INSTITUTION.name}. Découvrir la fiche : ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildOfficialWhatsappContactUrl(phone: string, topic?: string): string {
  const msg = topic
    ? `Bonjour l'${DEMO_INSTITUTION.name}, je souhaite des renseignements concernant : ${topic}.`
    : `Bonjour l'${DEMO_INSTITUTION.name}, je souhaite des renseignements sur vos formations.`;
  return buildWhatsappHref(phone, msg);
}
