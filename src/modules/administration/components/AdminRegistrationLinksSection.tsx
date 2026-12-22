import { Check, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AdminUser, EditableFormationFields } from '../../../types/admin';
import { isValidHttpUrl } from '../../../utils/validation';
import { Button } from '../../../components/ui/Button';
import {
  getAdminSettings, listAdminFormations, saveFormationRegistrationUrl,
  saveGeneralRegistrationUrl, type AdminFormationRow,
} from '../adminSupabaseRepository';

interface Props { user: AdminUser; storeVersion: number; }
export function AdminRegistrationLinksSection({ user, storeVersion }: Props) {
  void storeVersion;
  const [generalUrl, setGeneralUrl] = useState('');
  const [formations, setFormations] = useState<AdminFormationRow[]>([]);
  const [urls, setUrls] = useState<Record<string,string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string|null>(null);

  useEffect(() => {
    let active=true;
    void Promise.all([getAdminSettings(),listAdminFormations()]).then(([settings,rows])=>{
      if(!active)return;
      setGeneralUrl(settings.general_registration_url);
      setFormations(rows);
      setUrls(Object.fromEntries(rows.map(row=>[row.id,row.registration_url??''])));
    }).catch(error=>{if(active)setFeedback(error instanceof Error?error.message:'Chargement impossible.');})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[]);

  async function saveGeneral(){
    if(!isValidHttpUrl(generalUrl)){setFeedback('Le lien général doit être une URL valide en HTTPS ou HTTP.');return;}
    setSaving(true);setFeedback(null);
    try{await saveGeneralRegistrationUrl(generalUrl.trim(),user);setFeedback('Lien général enregistré dans Supabase.');}
    catch(error){setFeedback(error instanceof Error?error.message:'Enregistrement impossible.');}
    finally{setSaving(false);}
  }

  async function saveSpecific(row:AdminFormationRow){
    const value=(urls[row.id]??'').trim();
    if(value && !isValidHttpUrl(value)){setFeedback(`Le lien de « ${row.title} » doit commencer par https:// ou http://.`);return;}
    setSaving(true);setFeedback(null);
    try{await saveFormationRegistrationUrl(row.id,row.title,value,user);setFeedback(`Lien spécifique enregistré pour « ${row.title} ».`);}
    catch(error){setFeedback(error instanceof Error?error.message:'Enregistrement impossible.');}
    finally{setSaving(false);}
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1"><h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)]">Liens d’inscription externes</h1><p className="text-sm text-[var(--color-text-secondary)]">Les redirections restent dirigées vers la plateforme d’inscription existante. Les liens sont conservés dans Supabase.</p></div>
      {feedback&&<p role="status" className="p-3 rounded border bg-[var(--color-brand-50)] text-sm">{feedback}</p>}
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 flex items-start gap-3 text-sm"><Info className="w-5 h-5 mt-0.5 shrink-0"/><p className="text-[var(--color-text-secondary)]">Les inscriptions confirmées ne sont pas synchronisées automatiquement : cela nécessitera une API autorisée par le développeur de la plateforme existante.</p></div>
      {loading?<p className="p-6 text-sm">Chargement des liens…</p>:<>
        <section className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-3">
          <label htmlFor="general-link" className="font-display font-semibold text-base">Lien général de la plateforme d’inscription</label>
          <div className="flex flex-col sm:flex-row gap-3"><input id="general-link" type="url" value={generalUrl} onChange={e=>setGeneralUrl(e.target.value)} placeholder="https://…" className="flex-1 min-h-[42px] px-3 rounded border"/><Button variant="accent" size="sm" disabled={saving} onClick={()=>void saveGeneral()}><Check className="w-4 h-4"/>{saving?'Enregistrement…':'Enregistrer'}</Button></div>
        </section>
        <section className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4"><h2 className="font-display font-semibold text-base">Liens spécifiques par formation</h2>
          {formations.length===0?<p className="text-sm text-[var(--color-text-secondary)]">Aucune formation enregistrée. Ajoute d’abord les fiches dans l’onglet Formations.</p>:formations.map(row=><div key={row.id} className="py-3 border-b last:border-0 space-y-2"><label htmlFor={`url-${row.id}`} className="block text-sm font-medium">{row.title} <span className="text-xs text-[var(--color-text-muted)]">({row.category_label})</span></label><div className="flex flex-col sm:flex-row gap-2"><input id={`url-${row.id}`} type="url" value={urls[row.id]??''} onChange={e=>setUrls(current=>({...current,[row.id]:e.target.value}))} placeholder="Vide = utiliser le lien général" className="flex-1 min-h-[40px] px-3 rounded border text-sm"/><Button variant="secondary" size="sm" disabled={saving} onClick={()=>void saveSpecific(row)}>Enregistrer</Button></div></div>)}
        </section>
      </>}
    </div>
  );
}
