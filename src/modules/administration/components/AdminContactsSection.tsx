import { Check } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { getDemoStore, updateSiteSettings } from '../../../repositories/demo/demoStore';
import type { AdminUser } from '../../../types/admin';
import { isValidEmail, isValidHttpUrl, isValidPhone } from '../../../utils/validation';
import { Button } from '../../../components/ui/Button';

interface AdminContactsSectionProps {
  user: AdminUser;
  storeVersion: number;
}

interface ContactErrors {
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  generalRegistrationUrl?: string;
}

export function AdminContactsSection({ user, storeVersion }: AdminContactsSectionProps) {
  void storeVersion;
  const current = getDemoStore().settings;

  const [phone, setPhone] = useState(current.phone);
  const [whatsapp, setWhatsapp] = useState(current.whatsapp);
  const [email, setEmail] = useState(current.email);
  const [address, setAddress] = useState(current.address);
  const [hours, setHours] = useState(current.hours);
  const [generalRegistrationUrl, setGeneralRegistrationUrl] = useState(
    current.generalRegistrationUrl,
  );
  const [errors, setErrors] = useState<ContactErrors>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: ContactErrors = {};

    if (!isValidPhone(phone)) nextErrors.phone = 'Numéro de téléphone invalide (8 à 15 chiffres).';
    if (!isValidPhone(whatsapp)) nextErrors.whatsapp = 'Numéro WhatsApp invalide (8 à 15 chiffres).';
    if (!isValidEmail(email)) nextErrors.email = 'Adresse e-mail invalide.';
    if (address.trim().length < 5) nextErrors.address = 'Veuillez renseigner une adresse complète.';
    if (!isValidHttpUrl(generalRegistrationUrl)) {
      nextErrors.generalRegistrationUrl = 'Le lien général doit commencer par https:// ou http://.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    updateSiteSettings(
      {
        phone: phone.trim(),
        whatsapp: whatsapp.trim(),
        email: email.trim(),
        address: address.trim(),
        hours: hours.trim(),
        generalRegistrationUrl: generalRegistrationUrl.trim(),
      },
      'coordonnees',
      user,
    );
    setFeedback('Coordonnées officielles enregistrées et mises à jour sur le site public.');
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)] tracking-tight">
          Coordonnées officielles
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Ces informations alimentent le pied de page, la page Contact et le lien général de repli pour les inscriptions.
        </p>
      </div>

      {feedback && (
        <div className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] px-4 py-3 text-sm text-[var(--color-brand-900)]">
          {feedback}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 md:p-8 space-y-5 max-w-3xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-phone" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
              Téléphone officiel *
            </label>
            <input
              id="set-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
            />
            {errors.phone && <p className="mt-1 text-xs text-[var(--color-danger-text)]">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="set-whatsapp" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
              Numéro WhatsApp *
            </label>
            <input
              id="set-whatsapp"
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
            />
            {errors.whatsapp && <p className="mt-1 text-xs text-[var(--color-danger-text)]">{errors.whatsapp}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="set-email" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
            Adresse e-mail officielle *
          </label>
          <input
            id="set-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
          />
          {errors.email && <p className="mt-1 text-xs text-[var(--color-danger-text)]">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="set-address" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
            Adresse physique *
          </label>
          <input
            id="set-address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
          />
          {errors.address && <p className="mt-1 text-xs text-[var(--color-danger-text)]">{errors.address}</p>}
        </div>

        <div>
          <label htmlFor="set-hours" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
            Horaires d’ouverture
          </label>
          <input
            id="set-hours"
            type="text"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
          />
        </div>

        <div>
          <label htmlFor="set-reg-url" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
            Lien général d’inscription (repli) *
          </label>
          <input
            id="set-reg-url"
            type="url"
            value={generalRegistrationUrl}
            onChange={(e) => setGeneralRegistrationUrl(e.target.value)}
            className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
          />
          {errors.generalRegistrationUrl && (
            <p className="mt-1 text-xs text-[var(--color-danger-text)]">{errors.generalRegistrationUrl}</p>
          )}
        </div>

        <div className="pt-2">
          <Button type="submit" variant="accent" size="md">
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Enregistrer les coordonnées</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
