import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { AdminUser } from '../../../types/admin';
import { isValidEmail, isValidHttpUrl, isValidPhone } from '../../../utils/validation';
import { Button } from '../../../components/ui/Button';
import { getAdminSettings, saveAdminSettings } from '../adminSupabaseRepository';

interface AdminContactsSectionProps { user: AdminUser; storeVersion: number; }
interface ContactErrors { phone?: string; whatsapp?: string; email?: string; address?: string; generalRegistrationUrl?: string; }

export function AdminContactsSection({ user, storeVersion }: AdminContactsSectionProps) {
  void storeVersion;
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [hours, setHours] = useState('');
  const [generalRegistrationUrl, setGeneralRegistrationUrl] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void getAdminSettings().then((settings) => {
      if (!active) return;
      setPhone(settings.phone);
      setWhatsapp(settings.whatsapp);
      setEmail(settings.email);
      setAddress(settings.address);
      setHours(settings.opening_hours);
      setGeneralRegistrationUrl(settings.general_registration_url);
      setLoading(false);
    }).catch((error) => {
      if (active) { setFeedback(error instanceof Error ? error.message : 'Impossible de charger les paramètres.'); setLoading(false); }
    });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: ContactErrors = {};
    if (!isValidPhone(phone)) nextErrors.phone = 'Numéro de téléphone invalide (8 à 15 chiffres).';
    if (!isValidPhone(whatsapp)) nextErrors.whatsapp = 'Numéro WhatsApp invalide (8 à 15 chiffres).';
    if (!isValidEmail(email)) nextErrors.email = 'Adresse e-mail invalide.';
    if (address.trim().length < 5) nextErrors.address = 'Veuillez renseigner une adresse complète.';
    if (!isValidHttpUrl(generalRegistrationUrl)) nextErrors.generalRegistrationUrl = 'Le lien général doit commencer par https:// ou http://.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    setFeedback(null);
    try {
      const current = await getAdminSettings();
      await saveAdminSettings({
        phone: phone.trim(), whatsapp: whatsapp.trim(), email: email.trim(),
        address: address.trim(), opening_hours: hours.trim(),
        general_registration_url: generalRegistrationUrl.trim(),
        carousel_interval_seconds: current.carousel_interval_seconds,
      }, user);
      setFeedback('Coordonnées enregistrées dans Supabase. Elles seront visibles sur le site lorsque les données officielles seront activées.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Enregistrement impossible.');
    } finally { setSaving(false); }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)] tracking-tight">Coordonnées officielles</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">Ces informations sont enregistrées dans la base de données de l’établissement.</p>
      </div>
      {feedback && <div role="status" className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] px-4 py-3 text-sm text-[var(--color-brand-900)]">{feedback}</div>}
      <form onSubmit={handleSubmit} noValidate className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 md:p-8 space-y-5 max-w-3xl">
        {loading ? <p className="text-sm text-[var(--color-text-secondary)]">Chargement des paramètres enregistrés…</p> : <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label htmlFor="set-phone" className="block text-sm font-medium mb-1.5">Téléphone officiel *</label><input id="set-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)]"/>{errors.phone && <p className="mt-1 text-xs text-red-700">{errors.phone}</p>}</div>
            <div><label htmlFor="set-whatsapp" className="block text-sm font-medium mb-1.5">Numéro WhatsApp *</label><input id="set-whatsapp" type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)]"/>{errors.whatsapp && <p className="mt-1 text-xs text-red-700">{errors.whatsapp}</p>}</div>
          </div>
          <div><label htmlFor="set-email" className="block text-sm font-medium mb-1.5">Adresse e-mail officielle *</label><input id="set-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)]"/>{errors.email && <p className="mt-1 text-xs text-red-700">{errors.email}</p>}</div>
          <div><label htmlFor="set-address" className="block text-sm font-medium mb-1.5">Adresse physique *</label><input id="set-address" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)]"/>{errors.address && <p className="mt-1 text-xs text-red-700">{errors.address}</p>}</div>
          <div><label htmlFor="set-hours" className="block text-sm font-medium mb-1.5">Horaires d’ouverture</label><input id="set-hours" value={hours} onChange={(e) => setHours(e.target.value)} className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)]"/></div>
          <div><label htmlFor="set-reg-url" className="block text-sm font-medium mb-1.5">Lien général d’inscription *</label><input id="set-reg-url" type="url" value={generalRegistrationUrl} onChange={(e) => setGeneralRegistrationUrl(e.target.value)} className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)]"/>{errors.generalRegistrationUrl && <p className="mt-1 text-xs text-red-700">{errors.generalRegistrationUrl}</p>}</div>
          <Button type="submit" variant="accent" size="md" disabled={saving}><Check className="w-4 h-4"/><span>{saving ? 'Enregistrement…' : 'Enregistrer les coordonnées'}</span></Button>
        </>}
      </form>
    </div>
  );
}
