import { useEffect, useState } from 'react';
import { listAdminContacts, updateAdminContactStatus, type AdminContactRow } from '../adminSupabaseRepository';
import type { AdminUser } from '../../../types/admin';

interface Props { user: AdminUser; storeVersion: number; }
const STATUSES = [
  { value: 'nouveau', label: 'Nouveau' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'traite', label: 'Traité' },
  { value: 'archive', label: 'Archivé' },
];

export function AdminMessagesSection({ user, storeVersion }: Props) {
  void storeVersion;
  const [items, setItems] = useState<AdminContactRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [filter, setFilter] = useState('tous');
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    try { setItems(await listAdminContacts()); setError(null); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Impossible de charger les messages.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);

  async function changeStatus(item: AdminContactRow, status: string) {
    setSavingId(item.id); setError(null);
    try {
      await updateAdminContactStatus(item.id, status, user);
      setItems((current) => current.map((row) => row.id === item.id ? {...row,status} : row));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Mise à jour impossible.'); }
    finally { setSavingId(null); }
  }

  const filtered = filter === 'tous' ? items : items.filter((item) => item.status === filter);
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div><h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)]">Messages reçus</h1><p className="text-sm text-[var(--color-text-secondary)]">Messages envoyés depuis le formulaire public, conservés dans Supabase.</p></div>
        <select value={filter} onChange={(e)=>setFilter(e.target.value)} aria-label="Filtrer les messages" className="min-h-[40px] px-3 rounded border bg-white text-sm"><option value="tous">Tous ({items.length})</option>{STATUSES.map((s)=><option key={s.value} value={s.value}>{s.label}</option>)}</select>
      </div>
      {error && <p role="alert" className="p-3 rounded border border-red-200 bg-red-50 text-sm text-red-800">{error}</p>}
      {loading ? <p className="p-8 text-sm">Chargement des messages…</p> : filtered.length===0 ? <div className="bg-white border rounded-lg p-8 text-center text-sm text-[var(--color-text-secondary)]">Aucun message dans cette catégorie.</div> : (
        <div className="space-y-3">{filtered.map((item)=><article key={item.id} className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2"><div><p className="text-xs text-[var(--color-text-muted)]">{new Date(item.created_at).toLocaleString('fr-FR')}</p><h2 className="font-semibold text-base text-[var(--color-brand-950)]">{item.subject}</h2><p className="text-sm text-[var(--color-text-secondary)]">{item.full_name} · <a className="underline" href={`mailto:${item.email}`}>{item.email}</a>{item.phone ? ` · ${item.phone}` : ''}</p></div><select disabled={savingId===item.id} value={item.status} onChange={(e)=>void changeStatus(item,e.target.value)} aria-label={`Statut du message de ${item.full_name}`} className="min-h-[38px] px-3 rounded border bg-white text-sm">{STATUSES.map((s)=><option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-[var(--color-text-secondary)]">{item.message}</p>
        </article>)}</div>
      )}
    </div>
  );
}
