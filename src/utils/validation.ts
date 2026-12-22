/**
 * Utilitaires stricts de validation des données saisies dans l'administration.
 * Bloque notamment les schémas dangereux (javascript:, data:, etc.) sur les URL.
 */

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeExternalUrl(value: string): string | null {
  if (!isValidHttpUrl(value)) return null;
  return new URL(value.trim()).toString();
}

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/[^\d]/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

export function buildWhatsappHref(phoneNumber: string, text?: string): string {
  const digits = phoneNumber.replace(/[^\d]/g, '');
  if (!digits) return '';
  const base = `https://wa.me/${digits}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function clampCarouselInterval(seconds: number): number {
  if (!Number.isFinite(seconds)) return 15;
  return Math.min(20, Math.max(15, Math.round(seconds)));
}

export function sanitizePlainText(value: string, maxLength = 500): string {
  return value.replace(/[<>]/g, '').trim().slice(0, maxLength);
}
