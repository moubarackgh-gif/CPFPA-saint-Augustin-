import { Check, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { AdminUser } from '../../../types/admin';
import type { AnnouncementKind } from '../../../types/domain';
import { Button } from '../../../components/ui/Button';
import { listAdminAnnouncements, saveAdminAnnouncement, type AdminAnnouncementRow } from '../adminSupabaseRepository';

interface Props { user: AdminUser; storeVersion: number; }
const KINDS: AnnouncementKind[] = ['Inscriptions', 'Rentrée', 'Échéance', 'Événement'];

export function AdminAnnouncementsSection({ user, storeVersion }: Props) {
  void storeVersion;
  const [items, setItems] = useState<AdminAnnouncementRow[]>([]);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [kind, setKind] = useState<AnnouncementKind>('Inscriptions');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<'brouillon' | 'publie'>('brouillon');
  const [relatedPath, setRelatedPath] = useState('');
  const [relatedLabel, setRelatedLabel] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    try { setItems(await listAdminAnnouncements()); setFeedback(null); }
    catch (error) { setFeedback(error instanceof Error ? error.message : 'Chargement impossible.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);

  function resetForm() {
    setEditingId(undefined); setKind('Inscriptions'); setTitle(''); setSummary('');
    setPublishDate(new Date().toISOString().slice(0, 10)); setEndDate('');
    setStatus('brouillon'); setRelatedPath(''); setRelatedLabel('');
  }

  function startEdit(item: AdminAnnouncementRow) {
    setEditingId(item.id); setKind(item.kind as AnnouncementKind); setTitle(item.title);
    setSummary(item.summary); setPublishDate(item.publish_date); setEndDate(item.end_date ?? '');
    setStatus(item.status); setRelatedPath(item.related_path ?? ''); setRelatedLabel(item.related_label ?? '');
    setFeedback(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !summary.trim()) { setFeedback('Le titre et le résumé sont obligatoires.'); return; }
    if (endDate && endDate < publishDate) { setFeedback('La date de fin doit être postérieure à la date de publication.'); return; }
    setSaving(true); setFeedback(null);
    try {
      await saveAdminAnnouncement({
        ...(editingId ? { id: editingId } : {}),
        kind, title: title.trim(), summary: summary.trim(), publish_date: publishDate,
        end_date: endDate || null, status, related_path: relatedPath.trim() || null,
        related_label: relatedLabel.trim() || null,
      }, user);
      await refresh(); resetForm(); setFeedback('Annonce enregistrée dans Supabase.');
    } catch (error) { setFeedback(error instanceof Error ? error.message : 'Enregistrement impossible.'); }
    finally { setSaving(false); }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)]">Annonces &amp; actualités</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">Les brouillons restent privés. Seules les annonces publiées et valides sont visibles du public.</p>
      </div>
      {feedback && <p role="status" className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] p-3 text-sm">{feedback}</p>}
      <form onSubmit={handleSubmit} className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
        <h2 className="font-display font-semibold text-lg text-[var(--color-brand-950)]">{editingId ? 'Modifier une annonce' : 'Créer une annonce'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-sm font-medium space-y-1.5">Type<select value={kind} onChange={(e) => setKind(e.target.value as AnnouncementKind)} className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white">{KINDS.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
          <label className="text-sm font-medium space-y-1.5">Statut<select value={status} onChange={(e) => setStatus(e.target.value as 'brouillon' | 'publie')} className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white"><option value="brouillon">Brouillon</option><option value="publie">Publié</option></select></label>
        </div>
        <label className="block text-sm font-medium space-y-1.5">Titre<input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={160} className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
        <label className="block text-sm font-medium space-y-1.5">Résumé<textarea value={summary} onChange={(e) => setSummary(e.target.value)} required rows={3} maxLength={1000} className="w-full px-3 py-2 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-sm font-medium space-y-1.5">Date de publication<input type="date" value={publishDate} onChange={(e) => setPublishDate(e.target.value)} required className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
          <label className="text-sm font-medium space-y-1.5">Date de fin (facultative)<input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-sm font-medium space-y-1.5">Lien associé (facultatif)<input value={relatedPath} onChange={(e) => setRelatedPath(e.target.value)} placeholder="/formations" className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
          <label className="text-sm font-medium space-y-1.5">Libellé du lien<input value={relatedLabel} onChange={(e) => setRelatedLabel(e.target.value)} className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="accent" size="sm" disabled={saving}><Check className="w-4 h-4"/>{saving ? 'Enregistrement…' : 'Enregistrer'}</Button>
          <Button type="button" variant="secondary" size="sm" onClick={resetForm}>Nouvelle annonce</Button>
        </div>
      </form>
      <section className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] divide-y divide-[var(--color-border)]">
        <div className="p-4 font-semibold text-sm">Annonces enregistrées ({items.length})</div>
        {loading ? <p className="p-6 text-sm text-[var(--color-text-secondary)]">Chargement…</p> : items.length === 0 ? <p className="p-8 text-center text-sm text-[var(--color-text-secondary)]">Aucune annonce enregistrée. Crée la première annonce lorsque le contenu officiel sera prêt.</p> : items.map((item) => (
          <article key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1"><p className="text-xs text-[var(--color-text-muted)]">{item.kind} · {item.publish_date} · {item.status === 'publie' ? 'Publié' : 'Brouillon'}</p><h3 className="font-semibold text-sm text-[var(--color-brand-950)]">{item.title}</h3><p className="text-sm text-[var(--color-text-secondary)]">{item.summary}</p></div>
            <Button variant="secondary" size="sm" onClick={() => startEdit(item)}>Modifier</Button>
          </article>
        ))}
      </section>
    </div>
  );
}
