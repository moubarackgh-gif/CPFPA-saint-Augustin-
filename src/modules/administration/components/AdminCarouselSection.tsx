import { ArrowDown, ArrowUp, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AdminUser, CarouselItemConfig } from '../../../types/admin';
import { Button } from '../../../components/ui/Button';
import { listAdminCarousel, listAdminFormations, saveAdminCarousel, type AdminFormationRow } from '../adminSupabaseRepository';

interface Props { user: AdminUser; storeVersion: number; }
export function AdminCarouselSection({ user, storeVersion }: Props) {
  void storeVersion;
  const [formations, setFormations] = useState<AdminFormationRow[]>([]);
  const [items, setItems] = useState<CarouselItemConfig[]>([]);
  const [intervalSeconds, setIntervalSeconds] = useState(3);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    try {
      const [allFormations, configured] = await Promise.all([listAdminFormations(), listAdminCarousel()]);
      setFormations(allFormations);
      const config = new Map(configured.map((item) => [item.formation_id, item]));
      setItems(allFormations.map((formation, index) => ({
        formationId: formation.id,
        enabled: config.get(formation.id)?.is_enabled ?? false,
        order: config.get(formation.id)?.display_order ?? index + 1,
      })).sort((a,b) => a.order - b.order));
      setFeedback(null);
    } catch (error) { setFeedback(error instanceof Error ? error.message : 'Chargement du carrousel impossible.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);

  function toggle(id: string) { setItems((prev) => prev.map((item) => item.formationId === id ? {...item,enabled:!item.enabled} : item)); }
  function move(index: number, delta: -1 | 1) {
    const target=index+delta; if(target<0 || target>=items.length) return;
    setItems((prev) => { const next=[...prev]; [next[index],next[target]]=[next[target],next[index]]; return next.map((v,i)=>({...v,order:i+1})); });
  }
  async function save() {
    if (!items.some((item) => item.enabled)) { setFeedback('Active au moins une formation pour le carrousel.'); return; }
    setSaving(true); setFeedback(null);
    try {
      await saveAdminCarousel(items.map((item) => ({formation_id:item.formationId,is_enabled:item.enabled,display_order:item.order})), intervalSeconds, user);
      setFeedback('Carrousel enregistré dans Supabase.');
      await refresh();
    } catch (error) { setFeedback(error instanceof Error ? error.message : 'Enregistrement impossible.'); }
    finally { setSaving(false); }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1"><h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)]">Formations à la une</h1><p className="text-sm text-[var(--color-text-secondary)]">Sélection et ordre des diapositives enregistrés dans Supabase. La transition visuelle reste verrouillée.</p></div>
      {feedback && <p role="status" className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] p-3 text-sm">{feedback}</p>}
      {loading ? <p className="p-8 text-sm">Chargement…</p> : formations.length===0 ? <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-8"><h2 className="font-semibold">Aucune formation à sélectionner</h2><p className="text-sm text-[var(--color-text-secondary)] mt-2">Le carrousel est prêt côté base de données. Ajoute d’abord les formations officielles dans le catalogue.</p></div> : (
        <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 space-y-5">
          <label className="flex flex-wrap items-center justify-between gap-3 text-sm font-medium">Durée par diapositive <span className="flex items-center gap-3"><input type="range" min={1} max={5} value={intervalSeconds} onChange={(e)=>setIntervalSeconds(Number(e.target.value))}/><strong>{intervalSeconds} s</strong></span></label>
          <div className="divide-y divide-[var(--color-border)]">{items.map((item,index)=>{const formation=formations.find((f)=>f.id===item.formationId)!;return <div key={item.formationId} className="py-3 flex items-center justify-between gap-3"><label className="flex items-center gap-3"><input type="checkbox" checked={item.enabled} onChange={()=>toggle(item.formationId)}/><span><strong className="block text-sm">{formation.title}</strong><small className="text-xs text-[var(--color-text-muted)]">{formation.is_published?'Publiée':'Non publiée'} · {item.enabled?'Affichée':'Masquée'}</small></span></label><span className="flex gap-2"><button type="button" aria-label="Monter" disabled={index===0} onClick={()=>move(index,-1)} className="border rounded p-2 disabled:opacity-30"><ArrowUp className="w-4 h-4"/></button><button type="button" aria-label="Descendre" disabled={index===items.length-1} onClick={()=>move(index,1)} className="border rounded p-2 disabled:opacity-30"><ArrowDown className="w-4 h-4"/></button></span></div>})}</div>
          <Button variant="accent" size="sm" disabled={saving} onClick={()=>void save()}><Check className="w-4 h-4"/>{saving?'Enregistrement…':'Enregistrer le carrousel'}</Button>
        </div>
      )}
    </div>
  );
}
