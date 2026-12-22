import { Check, Eye } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { AdminUser, EditableFormationFields } from '../../../types/admin';
import { isValidHttpUrl } from '../../../utils/validation';
import { Button } from '../../../components/ui/Button';
import { listAdminFormations, publishFormation, saveFormationDraft, type AdminFormationRow } from '../adminSupabaseRepository';

interface Props { user: AdminUser; storeVersion: number; }
const emptyFields: EditableFormationFields = {
  shortDescription: '', duration: '', tuitionLabel: '', nextSessionDate: '',
  registrationDeadline: '', availability: 'Bientôt disponible', registrationUrl: '',
};

function fieldsFrom(row: AdminFormationRow): EditableFormationFields {
  return {
    shortDescription: row.draft_payload?.shortDescription ?? row.short_description,
    duration: row.draft_payload?.duration ?? row.duration,
    tuitionLabel: row.draft_payload?.tuitionLabel ?? row.tuition_label,
    nextSessionDate: row.draft_payload?.nextSessionDate ?? row.next_session_date,
    registrationDeadline: row.draft_payload?.registrationDeadline ?? row.registration_deadline,
    availability: row.draft_payload?.availability ?? row.availability as EditableFormationFields['availability'],
    registrationUrl: row.draft_payload?.registrationUrl ?? row.registration_url ?? '',
  };
}

export function AdminFormationsSection({ user, storeVersion }: Props) {
  void storeVersion;
  const [rows, setRows] = useState<AdminFormationRow[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState<EditableFormationFields>(emptyFields);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function refresh(keepId?: string) {
    setLoading(true);
    try {
      const result = await listAdminFormations();
      setRows(result);
      const nextId = keepId && result.some((r) => r.id === keepId) ? keepId : result[0]?.id ?? '';
      setSelectedId(nextId);
      const next = result.find((r) => r.id === nextId);
      setForm(next ? fieldsFrom(next) : emptyFields);
      setFeedback(null);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Chargement des formations impossible.');
    } finally { setLoading(false); }
  }

  useEffect(() => { void refresh(); }, []);

  const selected = useMemo(() => rows.find((row) => row.id === selectedId) ?? null, [rows, selectedId]);

  function selectRow(id: string) {
    const row = rows.find((item) => item.id === id);
    setSelectedId(id);
    setForm(row ? fieldsFrom(row) : emptyFields);
    setFeedback(null);
  }

  async function save(publish: boolean) {
    if (!selected) return;
    if (form.registrationUrl.trim() && !isValidHttpUrl(form.registrationUrl)) {
      setFeedback("Le lien d'inscription doit commencer par https:// ou http://.");
      return;
    }
    setSaving(true); setFeedback(null);
    try {
      if (publish) await publishFormation(selected.id, selected.title, form, user);
      else await saveFormationDraft(selected.id, selected.title, form, user);
      await refresh(selected.id);
      setFeedback(publish ? 'Modifications publiées dans Supabase.' : 'Brouillon enregistré dans Supabase.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Enregistrement impossible.');
    } finally { setSaving(false); }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1"><h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)]">Gestion des formations</h1><p className="text-sm text-[var(--color-text-secondary)]">Les brouillons et publications sont enregistrés dans la base Supabase de l’établissement.</p></div>
      {feedback && <p role="status" className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] p-3 text-sm">{feedback}</p>}
      {loading ? <p className="p-8 text-sm text-[var(--color-text-secondary)]">Chargement des formations officielles…</p> : rows.length === 0 ? (
        <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-8 space-y-2"><h2 className="font-semibold text-lg">Aucune formation enregistrée</h2><p className="text-sm text-[var(--color-text-secondary)]">La base est volontairement vide : aucune formation fictive n’a été importée comme donnée officielle. La prochaine sous-étape sera l’ajout guidé des formations réelles et de leurs catégories.</p></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] divide-y divide-[var(--color-border)]">{rows.map((row) => <button key={row.id} type="button" onClick={() => selectRow(row.id)} className={`w-full text-left p-4 hover:bg-[var(--color-bg-page)] ${selectedId === row.id ? 'bg-[var(--color-brand-50)]' : ''}`}><strong className="block text-sm text-[var(--color-brand-950)]">{row.title}</strong><span className="text-xs text-[var(--color-text-muted)]">{row.category_label} · {row.is_published ? 'Publiée' : 'Non publiée'}{row.draft_payload ? ' · Brouillon' : ''}</span></button>)}</div>
          {selected && <div className="lg:col-span-8 bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
            <div><p className="text-xs text-[var(--color-accent-700)]">{selected.category_label}</p><h2 className="font-display font-bold text-xl text-[var(--color-brand-950)]">{selected.title}</h2><p className="text-xs text-[var(--color-text-muted)]">{selected.is_published ? 'Visible selon son statut de publication' : 'Non publiée'}</p></div>
            <label className="block text-sm font-medium space-y-1.5">Description courte<textarea rows={3} value={form.shortDescription} onChange={(e) => setForm({...form,shortDescription:e.target.value})} className="w-full px-3 py-2 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="text-sm font-medium space-y-1.5">Durée<input value={form.duration} onChange={(e) => setForm({...form,duration:e.target.value})} className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
              <label className="text-sm font-medium space-y-1.5">Tarif officiel<input value={form.tuitionLabel} onChange={(e) => setForm({...form,tuitionLabel:e.target.value})} className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
              <label className="text-sm font-medium space-y-1.5">Prochaine rentrée<input value={form.nextSessionDate} onChange={(e) => setForm({...form,nextSessionDate:e.target.value})} className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
              <label className="text-sm font-medium space-y-1.5">Date limite d’inscription<input value={form.registrationDeadline} onChange={(e) => setForm({...form,registrationDeadline:e.target.value})} className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
              <label className="text-sm font-medium space-y-1.5">Disponibilité<select value={form.availability} onChange={(e) => setForm({...form,availability:e.target.value as EditableFormationFields['availability']})} className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white"><option>Ouverte</option><option>Bientôt disponible</option><option>Complet</option></select></label>
              <label className="text-sm font-medium space-y-1.5">Lien d’inscription<input type="url" value={form.registrationUrl} onChange={(e) => setForm({...form,registrationUrl:e.target.value})} className="w-full min-h-[42px] px-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
            </div>
            <div className="flex flex-wrap gap-2"><Button variant="secondary" size="sm" disabled={saving} onClick={() => void save(false)}><Eye className="w-4 h-4"/>Enregistrer le brouillon</Button><Button variant="accent" size="sm" disabled={saving} onClick={() => void save(true)}><Check className="w-4 h-4"/>{saving ? 'Enregistrement…' : 'Publier les modifications'}</Button></div>
          </div>}
        </div>
      )}
    </div>
  );
}
