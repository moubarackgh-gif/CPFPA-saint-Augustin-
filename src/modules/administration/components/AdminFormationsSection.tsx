import { Check } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { AdminUser, EditableFormationFields } from '../../../types/admin';
import { isValidHttpUrl } from '../../../utils/validation';
import { Button } from '../../../components/ui/Button';
import {
  listAdminFormations, publishFormation, saveFormationDraft,
  type AdminFormationRow,
} from '../adminSupabaseRepository';

interface Props { user: AdminUser; storeVersion: number; }
const emptyFields: EditableFormationFields = {
  title: '', shortDescription: '', fullDescription: '', duration: '', durationMonths: 1, tuitionLabel: '',
  nextSessionDate: '', registrationDeadline: '', availability: 'Bientôt disponible',
  registrationUrl: '', requiredLevel: '', requiredEquipment: '', registrationFeeXof: 0,
  uniformFeeXof: 0, admissionRequirementsText: '', objectivesText: '',
  scheduleSummary: '', certificationLabel: '', imageUrl: '', imageAlt: '', additionalFeesText: '',
};
function fieldsFrom(row: AdminFormationRow): EditableFormationFields {
  return {
    title: row.draft_payload?.title ?? row.title,
    shortDescription: row.draft_payload?.shortDescription ?? row.short_description,
    fullDescription: row.draft_payload?.fullDescription ?? row.full_description,
    requiredLevel: row.draft_payload?.requiredLevel ?? row.required_level,
    requiredEquipment: row.draft_payload?.requiredEquipment ?? row.required_equipment,
    registrationFeeXof: row.draft_payload?.registrationFeeXof ?? row.registration_fee_xof,
    uniformFeeXof: row.draft_payload?.uniformFeeXof ?? row.uniform_fee_xof,
    admissionRequirementsText: row.draft_payload?.admissionRequirementsText ?? (row.admission_requirements ?? []).join('\n'),
    objectivesText: row.draft_payload?.objectivesText ?? (row.objectives ?? []).join('\n'),
    scheduleSummary: row.draft_payload?.scheduleSummary ?? row.schedule_summary,
    certificationLabel: row.draft_payload?.certificationLabel ?? row.certification_label,
    imageUrl: row.draft_payload?.imageUrl ?? row.image_url,
    imageAlt: row.draft_payload?.imageAlt ?? row.image_alt,
    additionalFeesText: row.draft_payload?.additionalFeesText ?? (row.additional_fees ?? []).map((fee) => `${fee.label}|${fee.amount_xof}`).join('\n'),
    duration: row.draft_payload?.duration ?? row.duration,
    durationMonths: row.draft_payload?.durationMonths ?? row.duration_months,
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
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Chargement des formations impossible.');
    } finally { setLoading(false); }
  }

  useEffect(() => { void refresh(); }, []);
  const selected = useMemo(() => rows.find((row) => row.id === selectedId) ?? null, [rows, selectedId]);

  function selectRow(id: string) {
    const row = rows.find((item) => item.id === id);
    setSelectedId(id); setForm(row ? fieldsFrom(row) : emptyFields); setFeedback(null);
  }

  async function save(publish: boolean) {
    if (!selected) return;
    if (form.registrationUrl.trim() && !isValidHttpUrl(form.registrationUrl)) {
      setFeedback("Le lien d'inscription doit commencer par https:// ou http://."); return;
    }
    setSaving(true); setFeedback(null);
    try {
      if (publish) await publishFormation(selected.id, selected.title, form, user);
      else await saveFormationDraft(selected.id, selected.title, form, user);
      await refresh(selected.id);
      setFeedback(publish ? 'Modifications publiées dans Supabase.' : 'Brouillon enregistré dans Supabase.');
    } catch (error) { setFeedback(error instanceof Error ? error.message : 'Enregistrement impossible.'); }
    finally { setSaving(false); }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1"><h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)]">Gestion des formations</h1><p className="text-sm text-[var(--color-text-secondary)]">Modifie uniquement les fiches de formation déjà enregistrées.</p></div>
      {feedback && <p role="status" className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] p-3 text-sm">{feedback}</p>}
      {loading ? <p className="p-8 text-sm text-[var(--color-text-secondary)]">Chargement des formations officielles…</p> : rows.length === 0 ? <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-8"><h2 className="font-semibold text-lg">Aucune formation enregistrée</h2><p className="text-sm text-[var(--color-text-secondary)] mt-2">Aucune fiche de formation existante n’est disponible à modifier.</p></div> : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] divide-y divide-[var(--color-border)]">{rows.map((row) => <button key={row.id} type="button" onClick={() => selectRow(row.id)} className={`w-full text-left p-4 hover:bg-[var(--color-bg-page)] ${selectedId === row.id ? 'bg-[var(--color-brand-50)]' : ''}`}><strong className="block text-sm text-[var(--color-brand-950)]">{row.title}</strong><span className="text-xs text-[var(--color-text-muted)]">{row.category_label} · {row.is_published ? 'Publiée' : 'Non publiée'}{row.draft_payload ? ' · Brouillon' : ''}</span></button>)}</div>
          {selected && <div className="lg:col-span-8 bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
            <div><p className="text-xs text-[var(--color-accent-700)]">{selected.category_label}</p><h2 className="font-display font-bold text-xl text-[var(--color-brand-950)]">{selected.title}</h2><p className="text-xs text-[var(--color-text-muted)]">{selected.is_published ? 'Publiée' : 'Brouillon non publié'}</p></div>
            <label className="block text-sm font-medium space-y-1.5">Intitulé de la formation<input value={form.title ?? ''} onChange={(e) => setForm({...form,title:e.target.value})} className="w-full min-h-[42px] px-3 rounded border"/></label>
            <label className="block text-sm font-medium space-y-1.5">Description courte<textarea rows={3} value={form.shortDescription} onChange={(e) => setForm({...form,shortDescription:e.target.value})} className="w-full px-3 py-2 rounded-[var(--radius-md)] border border-[var(--color-border-strong)]"/></label>
            <label className="block text-sm font-medium space-y-1.5">Description détaillée<textarea rows={5} value={form.fullDescription ?? ''} onChange={(e) => setForm({...form,fullDescription:e.target.value})} className="w-full px-3 py-2 rounded border"/></label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="text-sm font-medium space-y-1.5">Durée<input value={form.duration} onChange={(e) => setForm({...form,duration:e.target.value})} className="w-full min-h-[42px] px-3 rounded border"/></label>
              <label className="text-sm font-medium space-y-1.5">Durée (en mois)<input type="number" min="1" value={form.durationMonths ?? 1} onChange={(e)=>setForm({...form,durationMonths:Number(e.target.value)})} className="w-full min-h-[42px] px-3 rounded border"/></label>
              <label className="text-sm font-medium space-y-1.5">Tarif officiel<input value={form.tuitionLabel} onChange={(e) => setForm({...form,tuitionLabel:e.target.value})} className="w-full min-h-[42px] px-3 rounded border"/></label>
              <label className="text-sm font-medium space-y-1.5">Prochaine rentrée<input value={form.nextSessionDate} onChange={(e) => setForm({...form,nextSessionDate:e.target.value})} className="w-full min-h-[42px] px-3 rounded border"/></label>
              <label className="text-sm font-medium space-y-1.5">Date limite d’inscription<input value={form.registrationDeadline} onChange={(e) => setForm({...form,registrationDeadline:e.target.value})} className="w-full min-h-[42px] px-3 rounded border"/></label>
              <label className="text-sm font-medium space-y-1.5">Disponibilité<select value={form.availability} onChange={(e) => setForm({...form,availability:e.target.value as EditableFormationFields['availability']})} className="w-full min-h-[42px] px-3 rounded border bg-white"><option>Ouverte</option><option>Bientôt disponible</option><option>Complet</option></select></label>
              <label className="text-sm font-medium space-y-1.5">Lien d’inscription<input type="url" value={form.registrationUrl} onChange={(e) => setForm({...form,registrationUrl:e.target.value})} className="w-full min-h-[42px] px-3 rounded border"/></label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="text-sm font-medium space-y-1.5">Niveau requis<input value={form.requiredLevel ?? ''} onChange={(e)=>setForm({...form,requiredLevel:e.target.value})} className="w-full min-h-[42px] px-3 rounded border"/></label>
              <label className="text-sm font-medium space-y-1.5">Matériel obligatoire<input value={form.requiredEquipment ?? ''} onChange={(e)=>setForm({...form,requiredEquipment:e.target.value})} className="w-full min-h-[42px] px-3 rounded border"/></label>
              <label className="text-sm font-medium space-y-1.5">Droit d'inscription (FCFA)<input type="number" min="0" value={form.registrationFeeXof ?? 0} onChange={(e)=>setForm({...form,registrationFeeXof:Number(e.target.value)})} className="w-full min-h-[42px] px-3 rounded border"/></label>
              <label className="text-sm font-medium space-y-1.5">Uniforme + T-shirt (FCFA)<input type="number" min="0" value={form.uniformFeeXof ?? 0} onChange={(e)=>setForm({...form,uniformFeeXof:Number(e.target.value)})} className="w-full min-h-[42px] px-3 rounded border"/></label>
            </div>
            <label className="block text-sm font-medium space-y-1.5">Conditions d'admission (une ligne par condition)<textarea rows={4} value={form.admissionRequirementsText ?? ''} onChange={(e)=>setForm({...form,admissionRequirementsText:e.target.value})} className="w-full p-3 rounded border"/></label>
            <label className="block text-sm font-medium space-y-1.5">Objectifs pédagogiques (une ligne par objectif)<textarea rows={4} value={form.objectivesText ?? ''} onChange={(e)=>setForm({...form,objectivesText:e.target.value})} className="w-full p-3 rounded border"/></label>
            <label className="block text-sm font-medium space-y-1.5">Rythme et modalités<textarea rows={2} value={form.scheduleSummary ?? ''} onChange={(e)=>setForm({...form,scheduleSummary:e.target.value})} className="w-full p-3 rounded border"/></label>
            <label className="block text-sm font-medium space-y-1.5">Attestation / validation<input value={form.certificationLabel ?? ''} onChange={(e)=>setForm({...form,certificationLabel:e.target.value})} className="w-full min-h-[42px] px-3 rounded border"/></label>
            <label className="block text-sm font-medium space-y-1.5">Frais complémentaires (une ligne par frais : Libellé|Montant en FCFA)<textarea rows={3} value={form.additionalFeesText ?? ''} onChange={(e)=>setForm({...form,additionalFeesText:e.target.value})} className="w-full p-3 rounded border" placeholder="Frais de stage|25000"/></label>
            <div className="flex flex-wrap gap-2"><Button variant="secondary" size="sm" disabled={saving} onClick={() => void save(false)}>Enregistrer le brouillon</Button><Button variant="accent" size="sm" disabled={saving} onClick={() => void save(true)}><Check className="w-4 h-4"/>{saving ? 'Enregistrement…' : 'Publier les modifications'}</Button></div>
          </div>}
        </div>
      )}
    </div>
  );
}
