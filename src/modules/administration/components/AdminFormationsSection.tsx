import { Check, Eye, RotateCcw, Save, X } from 'lucide-react';
import { useState } from 'react';
import { DEMO_FORMATIONS } from '../../../data/demo/formations';
import {
  discardFormationDraft,
  getDemoStore,
  publishFormationChanges,
  saveFormationDraft,
} from '../../../repositories/demo/demoStore';
import type { AdminUser, EditableFormationFields } from '../../../types/admin';
import type { AvailabilityStatus } from '../../../types/domain';
import { isValidHttpUrl } from '../../../utils/validation';
import { Button } from '../../../components/ui/Button';

interface AdminFormationsSectionProps {
  user: AdminUser;
  storeVersion: number;
}

export function AdminFormationsSection({ user, storeVersion }: AdminFormationsSectionProps) {
  void storeVersion;
  const store = getDemoStore();

  const [selectedId, setSelectedId] = useState(DEMO_FORMATIONS[0].id);
  const selectedBase = DEMO_FORMATIONS.find((item) => item.id === selectedId) ?? DEMO_FORMATIONS[0];
  const managed = store.formations[selectedBase.id];

  const [formState, setFormState] = useState<EditableFormationFields>(
    managed.draft ?? managed.published,
  );
  const [urlError, setUrlError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  function selectFormation(id: string) {
    setSelectedId(id);
    const nextManaged = getDemoStore().formations[id];
    setFormState(nextManaged.draft ?? nextManaged.published);
    setUrlError(null);
    setFeedback(null);
  }

  function validate(): boolean {
    if (formState.registrationUrl.trim().length > 0 && !isValidHttpUrl(formState.registrationUrl)) {
      setUrlError("Le lien d'inscription doit commencer par https:// ou http://.");
      return false;
    }
    setUrlError(null);
    return true;
  }

  function handleSaveDraft() {
    if (!validate()) return;
    saveFormationDraft(selectedBase.id, selectedBase.title, formState, user);
    setFeedback('Brouillon enregistré. Ces modifications ne sont pas encore visibles des visiteurs.');
  }

  function handlePublish() {
    if (!validate()) return;
    publishFormationChanges(selectedBase.id, selectedBase.title, formState, user);
    setFeedback('Modifications publiées et immédiatement visibles sur le site vitrine.');
  }

  function handleDiscardDraft() {
    discardFormationDraft(selectedBase.id, selectedBase.title, user);
    const refreshed = getDemoStore().formations[selectedBase.id];
    setFormState(refreshed.published);
    setUrlError(null);
    setFeedback('Brouillon annulé. La version publiée actuelle est restaurée.');
  }

  const hasDraft = Boolean(store.formations[selectedBase.id]?.draft);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)] tracking-tight">
          Gestion des formations
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Champs strictement autorisés : description courte, durée, tarif officiel, dates, disponibilité et lien d’inscription. La structure et le design restent verrouillés.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Liste des formations */}
        <div className="lg:col-span-4 bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] divide-y divide-[var(--color-border)]">
          {DEMO_FORMATIONS.map((item) => {
            const state = store.formations[item.id];
            const active = item.id === selectedBase.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectFormation(item.id)}
                className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--color-brand-50)]'
                    : 'hover:bg-[var(--color-bg-page)]'
                }`}
              >
                <p className="font-display font-semibold text-sm text-[var(--color-brand-950)]">
                  {item.title}
                </p>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  {state.published.duration} · {state.published.availability}
                  {state.draft ? ' · Brouillon en attente' : ''}
                </p>
              </button>
            );
          })}
        </div>

        {/* Formulaire restreint */}
        <div className="lg:col-span-8 bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border)] pb-4">
            <div>
              <p className="text-xs font-medium text-[var(--color-accent-700)]">
                {selectedBase.category}
              </p>
              <h2 className="font-display font-bold text-xl text-[var(--color-brand-950)]">
                {selectedBase.title}
              </h2>
            </div>
            <span className="text-xs font-medium text-[var(--color-text-muted)]">
              {hasDraft ? 'Brouillon non publié présent' : 'Synchronisé avec le site public'}
            </span>
          </div>

          {feedback && (
            <div className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] px-4 py-3 text-sm text-[var(--color-brand-900)]">
              {feedback}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="edit-desc" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                Description courte
              </label>
              <textarea
                id="edit-desc"
                rows={3}
                value={formState.shortDescription}
                onChange={(e) => setFormState({ ...formState, shortDescription: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="edit-duration" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                  Durée
                </label>
                <input
                  id="edit-duration"
                  type="text"
                  value={formState.duration}
                  onChange={(e) => setFormState({ ...formState, duration: e.target.value })}
                  className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="edit-tuition" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                  Tarif officiel
                </label>
                <input
                  id="edit-tuition"
                  type="text"
                  value={formState.tuitionLabel}
                  onChange={(e) => setFormState({ ...formState, tuitionLabel: e.target.value })}
                  className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="edit-start" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                  Prochaine rentrée
                </label>
                <input
                  id="edit-start"
                  type="text"
                  value={formState.nextSessionDate}
                  onChange={(e) => setFormState({ ...formState, nextSessionDate: e.target.value })}
                  className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="edit-deadline" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                  Date limite
                </label>
                <input
                  id="edit-deadline"
                  type="text"
                  value={formState.registrationDeadline}
                  onChange={(e) => setFormState({ ...formState, registrationDeadline: e.target.value })}
                  className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="edit-availability" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                  Disponibilité
                </label>
                <select
                  id="edit-availability"
                  value={formState.availability}
                  onChange={(e) =>
                    setFormState({ ...formState, availability: e.target.value as AvailabilityStatus })
                  }
                  className="w-full min-h-[42px] px-3 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
                >
                  <option value="Ouverte">Ouverte</option>
                  <option value="Bientôt disponible">Bientôt disponible</option>
                  <option value="Complet">Complet</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="edit-url" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                Lien d’inscription spécifique (laisser vide pour utiliser le lien général)
              </label>
              <input
                id="edit-url"
                type="url"
                value={formState.registrationUrl}
                onChange={(e) => setFormState({ ...formState, registrationUrl: e.target.value })}
                placeholder="https://inscription-demo.horizon-formation.example/..."
                className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
              />
              {urlError && (
                <p className="mt-1 text-xs text-[var(--color-danger-text)]">{urlError}</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--color-border)] flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" size="sm" onClick={handleSaveDraft}>
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Enregistrer en brouillon</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setPreviewOpen(true)}>
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>Prévisualiser</span>
            </Button>
            <Button variant="accent" size="sm" onClick={handlePublish}>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Publier</span>
            </Button>
            {hasDraft && (
              <Button variant="ghost" size="sm" onClick={handleDiscardDraft}>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Annuler le brouillon</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Modale de prévisualisation */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="bg-white rounded-[var(--radius-xl)] max-w-md w-full overflow-hidden shadow-[var(--shadow-elevated)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[var(--color-border)] flex items-center justify-between">
              <span className="font-display font-semibold text-sm text-[var(--color-brand-950)]">
                Prévisualisation avant publication
              </span>
              <button
                type="button"
                aria-label="Fermer la prévisualisation"
                onClick={() => setPreviewOpen(false)}
                className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-brand-950)] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <img
              src={selectedBase.imageUrl}
              alt={selectedBase.imageAlt}
              className="w-full h-44 object-cover"
            />
            <div className="p-5 space-y-3">
              <p className="text-xs font-medium text-[var(--color-accent-700)]">
                {selectedBase.category} · {formState.availability}
              </p>
              <h3 className="font-display font-bold text-xl text-[var(--color-brand-950)]">
                {selectedBase.title}
              </h3>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                {formState.shortDescription}
              </p>
              <dl className="pt-3 border-t border-[var(--color-border)] text-xs space-y-1.5">
                <div className="flex justify-between">
                  <dt className="text-[var(--color-text-muted)]">Durée</dt>
                  <dd className="font-semibold tabular-nums">{formState.duration}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--color-text-muted)]">Tarif</dt>
                  <dd className="font-semibold tabular-nums">{formState.tuitionLabel}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--color-text-muted)]">Prochaine rentrée</dt>
                  <dd className="font-medium tabular-nums">{formState.nextSessionDate}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--color-text-muted)]">Date limite</dt>
                  <dd className="font-medium tabular-nums">{formState.registrationDeadline}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
