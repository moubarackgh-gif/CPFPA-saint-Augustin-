import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { getDemoStore, saveAnnouncement } from '../../../repositories/demo/demoStore';
import type { AdminUser, ManagedAnnouncement } from '../../../types/admin';
import type { AnnouncementKind } from '../../../types/domain';
import { Button } from '../../../components/ui/Button';

interface AdminAnnouncementsSectionProps {
  user: AdminUser;
  storeVersion: number;
}

const KINDS: AnnouncementKind[] = ['Inscriptions', 'Rentrée', 'Échéance', 'Événement'];

export function AdminAnnouncementsSection({ user, storeVersion }: AdminAnnouncementsSectionProps) {
  void storeVersion;
  const announcements = getDemoStore().announcements;

  const [editingId, setEditingId] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);

  const [kind, setKind] = useState<AnnouncementKind>('Inscriptions');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<'brouillon' | 'publie'>('brouillon');
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  function startNew() {
    setEditingId(`ann-${Date.now()}`);
    setIsNew(true);
    setKind('Inscriptions');
    setTitle('');
    setSummary('');
    setPublishDate(new Date().toISOString().slice(0, 10));
    setEndDate('');
    setStatus('brouillon');
    setError(null);
    setFeedback(null);
  }

  function startEdit(item: ManagedAnnouncement) {
    setEditingId(item.id);
    setIsNew(false);
    setKind(item.kind);
    setTitle(item.title);
    setSummary(item.summary);
    setPublishDate(item.publishDate);
    setEndDate(item.endDate ?? '');
    setStatus(item.status);
    setError(null);
    setFeedback(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingId) return;

    if (title.trim().length < 3) {
      setError('Le titre doit contenir au moins 3 caractères.');
      return;
    }
    if (summary.trim().length < 10) {
      setError('Le contenu court doit contenir au moins 10 caractères.');
      return;
    }
    if (endDate && endDate < publishDate) {
      setError('La date de fin ne peut pas être antérieure à la date de publication.');
      return;
    }

    setError(null);
    saveAnnouncement(
      {
        id: editingId,
        kind,
        title: title.trim(),
        summary: summary.trim(),
        publishDate,
        endDate: endDate || undefined,
        status,
        relatedPath: '/formations',
        relatedLabel: 'Voir les formations',
      },
      isNew,
      user,
    );
    setFeedback(
      status === 'publie'
        ? 'Annonce publiée : elle est maintenant visible sur la page d’accueil.'
        : 'Annonce enregistrée en brouillon : elle reste invisible pour les visiteurs publics.',
    );
    setEditingId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)] tracking-tight">
            Gestion des annonces
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Seules les annonces au statut « Publié » (et non expirées) apparaissent sur le site vitrine.
          </p>
        </div>

        <Button variant="accent" size="sm" onClick={startNew}>
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Nouvelle annonce</span>
        </Button>
      </div>

      {feedback && (
        <div className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] px-4 py-3 text-sm text-[var(--color-brand-900)]">
          {feedback}
        </div>
      )}

      {editingId && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4"
        >
          <h2 className="font-display font-semibold text-lg text-[var(--color-brand-950)]">
            {isNew ? 'Créer une annonce' : 'Modifier l’annonce'}
          </h2>

          {error && <p className="text-xs text-[var(--color-danger-text)]">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="ann-title" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                Titre *
              </label>
              <input
                id="ann-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="ann-kind" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                Catégorie
              </label>
              <select
                id="ann-kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as AnnouncementKind)}
                className="w-full min-h-[42px] px-3 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
              >
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ann-summary" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
              Contenu court *
            </label>
            <textarea
              id="ann-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ann-start" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                Date de publication *
              </label>
              <input
                id="ann-start"
                type="date"
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
                className="w-full min-h-[42px] px-3 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="ann-end" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                Date de fin (facultative)
              </label>
              <input
                id="ann-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full min-h-[42px] px-3 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="ann-status" className="block text-sm font-medium text-[var(--color-brand-950)] mb-1.5">
                Statut
              </label>
              <select
                id="ann-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'brouillon' | 'publie')}
                className="w-full min-h-[42px] px-3 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
              >
                <option value="brouillon">Brouillon (privé)</option>
                <option value="publie">Publié (visible du public)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <Button type="submit" variant="accent" size="sm">
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Enregistrer</span>
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setEditingId(null)}>
              Annuler
            </Button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] divide-y divide-[var(--color-border)]">
        {announcements.map((item) => (
          <article
            key={item.id}
            className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          >
            <div className="space-y-1 max-w-2xl">
              <p className="text-xs font-medium tabular-nums">
                <span className="text-[var(--color-accent-700)]">{item.kind}</span>
                <span className="mx-2 text-[var(--color-border-strong)]">·</span>
                <span className={item.status === 'publie' ? 'text-[var(--color-success-text)] font-semibold' : 'text-[var(--color-warning-text)] font-semibold'}>
                  {item.status === 'publie' ? 'Publié' : 'Brouillon'}
                </span>
                <span className="mx-2 text-[var(--color-border-strong)]">·</span>
                <span className="text-[var(--color-text-muted)]">
                  {item.publishDate}
                  {item.endDate ? ` → ${item.endDate}` : ''}
                </span>
              </p>
              <h3 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
                {item.title}
              </h3>
              <p className="text-sm text-[var(--color-text-secondary)]">{item.summary}</p>
            </div>

            <Button variant="secondary" size="sm" onClick={() => startEdit(item)} className="self-start md:self-center">
              Modifier
            </Button>
          </article>
        ))}
      </div>
    </div>
  );
}
