import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { APP_ROUTES } from '../../app/routes';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { trackEvent } from '../analytics/analyticsService';
import { buildOfficialWhatsappContactUrl } from '../integrations/shareService';
import { centreService } from '../../services/centreService';
import { contactService } from '../../services/contactService';
import { contentService } from '../../services/contentService';
import type {
  ContactSubmissionResult,
  InstitutionInfo,
  TrainingCentre,
} from '../../types/domain';
import { Breadcrumb } from '../../components/ui/Breadcrumb';
import { Button } from '../../components/ui/Button';

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  message?: string;
}

export function ContactPage() {
  useDocumentMeta({
    title: 'Contact — CPFPA Saint-Augustin',
    description:
      'Contactez le CPFPA Saint-Augustin pour vos questions sur les formations, les admissions et les centres.',
  });

  const [institution, setInstitution] = useState<InstitutionInfo | null>(null);
  const [centres, setCentres] = useState<TrainingCentre[]>([]);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [centreId, setCentreId] = useState('');
  const [subject, setSubject] = useState('Demande de renseignements');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ContactSubmissionResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([contentService.getInstitution(), centreService.list()])
      .then(([inst, list]) => {
        setInstitution(inst);
        setCentres(list);
        if (!centreId && list[0]) setCentreId(list[0].id);
      })
      .catch(() => {});
  }, []);

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Veuillez indiquer votre nom complet.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Veuillez saisir une adresse e-mail valide.';
    }
    if (phone.trim().length > 0 && phone.trim().length < 8) {
      nextErrors.phone = 'Le numéro de téléphone semble trop court.';
    }
    if (message.trim().length < 15) {
      nextErrors.message = 'Veuillez préciser votre demande (au moins 15 caractères).';
    }
    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const submissionResult = await contactService.send({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        centreId,
        subject,
        message: message.trim(),
      });
      setResult(submissionResult);
      trackEvent('contact_form_submit', { centreId, subject });
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Votre demande n’a pas pu être enregistrée. Réessayez.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="bg-[var(--color-brand-900)] text-white py-12 md:py-16">
        <div className="site-container">
          <Breadcrumb
            inverse
            entries={[
              { label: 'Accueil', to: APP_ROUTES.home },
              { label: 'Contact' },
            ]}
          />
          <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight leading-tight">
            Contact et orientation
          </h1>
          <p className="mt-3 text-base text-[var(--color-text-inverse-muted)] max-w-[65ch]">
            Adressez une question sur nos formations, les admissions ou le centre le plus adapté à votre parcours.
          </p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Formulaire */}
            <div className="lg:col-span-7 bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 md:p-8 shadow-[var(--shadow-card)]">
              {result ? (
                <div className="space-y-4 py-6">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--color-success-bg)] text-[var(--color-success-text)]">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
                    Demande enregistrée
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] max-w-lg">
                    Merci pour votre message. Votre demande a été enregistrée dans l’espace administratif du CPFPA Saint-Augustin pour traitement.
                  </p>
                  <p className="text-sm font-medium text-[var(--color-brand-900)] tabular-nums">
                    Référence de votre demande : {result.referenceId}
                  </p>
                  <div className="pt-2">
                    <Button variant="secondary" size="md" onClick={() => setResult(null)}>
                      Envoyer un autre message
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <h2 className="font-display font-bold text-xl text-[var(--color-brand-950)]">
                    Écrire à l'établissement
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                        Nom complet *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Votre nom complet"
                        aria-invalid={Boolean(errors.fullName)}
                        className="w-full min-h-[44px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-[var(--color-danger-text)]">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                        Adresse e-mail *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="vous@exemple.com"
                        aria-invalid={Boolean(errors.email)}
                        className="w-full min-h-[44px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-[var(--color-danger-text)]">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-phone" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                        Téléphone / WhatsApp
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Votre numéro de téléphone"
                        aria-invalid={Boolean(errors.phone)}
                        className="w-full min-h-[44px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-[var(--color-danger-text)]">{errors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-centre" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                        Centre concerné
                      </label>
                      <select
                        id="contact-centre"
                        value={centreId}
                        onChange={(e) => setCentreId(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
                      >
                        <option value="">Sélectionner un centre (facultatif)</option>
                        {centres.map((centre) => (
                          <option key={centre.id} value={centre.id}>
                            {centre.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                      Objet
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
                    >
                      <option value="Demande de renseignements">Demande de renseignements</option>
                      <option value="Demande d'information sur une formation">Demande d'information sur une formation</option>
                      <option value="Renseignements sur un centre">Renseignements sur un centre</option>
                      <option value="Aide à l'inscription">Aide à l'inscription</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Précisez la formation souhaitée, vos disponibilités ou vos questions…"
                      aria-invalid={Boolean(errors.message)}
                      className="w-full px-3.5 py-3 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white resize-y"
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs text-[var(--color-danger-text)]">{errors.message}</p>
                    )}
                  </div>

                  {submitError && <p role="alert" className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-800">{submitError}</p>}

                  <div className="pt-1">
                    <Button type="submit" variant="accent" size="lg" disabled={submitting}>
                      {submitting ? 'Envoi en cours…' : 'Envoyer la demande'}
                    </Button>
                  </div>
                </form>
              )}
            </div>

            {/* Coordonnées */}
            <div className="lg:col-span-5 space-y-6">
              {institution && (
                <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4">
                  <h2 className="font-display font-bold text-lg text-[var(--color-brand-950)]">
                    CPFPA Saint-Augustin
                  </h2>
                  <ul className="space-y-3 text-sm text-[var(--color-text-secondary)]">
                    <li className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                      <span>{institution.contact.address}</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Clock className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                      <span>{institution.contact.hours}</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Phone className="w-4 h-4 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                      <span className="tabular-nums">{institution.contact.phone}</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <MessageCircle className="w-4 h-4 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                      <a
                        href={buildOfficialWhatsappContactUrl(institution.contact.whatsapp)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackEvent('whatsapp_click', { path: '/contact' })}
                        className="tabular-nums hover:text-[var(--color-brand-900)]"
                      >
                        WhatsApp : {institution.contact.whatsapp}
                      </a>
                    </li>
                    <li className="flex items-center gap-3">
                      <Mail className="w-4 h-4 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                      <a
                        href={`mailto:${institution.contact.email}`}
                        onClick={() => trackEvent('email_click', { path: '/contact' })}
                        className="hover:text-[var(--color-brand-900)]"
                      >
                        {institution.contact.email}
                      </a>
                    </li>
                  </ul>
                </div>
              )}

              <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4">
                <h2 className="font-display font-bold text-lg text-[var(--color-brand-950)]">
                  Contacts par centre
                </h2>
                <div className="divide-y divide-[var(--color-border)]">
                  {centres.map((centre) => (
                    <div key={centre.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1 text-sm">
                      <p className="font-display font-semibold text-[var(--color-brand-950)]">
                        {centre.name}
                      </p>
                      {centre.address && <p className="text-xs text-[var(--color-text-muted)]">{centre.address}</p>}
                      <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                        {centre.phone} · {centre.email}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
