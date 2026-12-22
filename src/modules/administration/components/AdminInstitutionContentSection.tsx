import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { supabaseClient } from '../../../lib/supabaseClient';
import { appConfig } from '../../../app/config';
import type { AdminUser } from '../../../types/admin';

type ContentKind = 'centres' | 'faq_items' | 'advantages' | 'testimonials';
type FieldKind = 'text' | 'textarea' | 'number' | 'boolean' | 'list';
interface FieldConfig { key: string; label: string; kind?: FieldKind; required?: boolean; hint?: string; }
interface ContentConfig { title: string; description: string; fields: FieldConfig[]; }
type Row = Record<string, unknown> & { id: string; is_published: boolean };

const CONFIG: Record<ContentKind, ContentConfig> = {
  centres: {
    title: 'Centres de formation',
    description: 'Coordonnées, présentation et équipements de chaque centre. Les coordonnées GPS sont facultatives.',
    fields: [
      {key:'id',label:'Identifiant technique',required:true,hint:'Ex. centre-cotonou'},
      {key:'slug',label:'Adresse courte (slug)',hint:'Facultatif : généré depuis le nom si laissé vide'},
      {key:'name',label:'Nom officiel du centre',required:true},
      {key:'city',label:'Ville',required:true},
      {key:'district',label:'Quartier / arrondissement',required:true},
      {key:'address',label:'Adresse complète',required:true},
      {key:'phone',label:'Téléphone',required:true},
      {key:'whatsapp',label:'WhatsApp',required:true},
      {key:'email',label:'E-mail',required:true},
      {key:'opening_hours',label:'Horaires',required:true},
      {key:'short_description',label:'Présentation courte',kind:'textarea',required:true},
      {key:'full_description',label:'Présentation détaillée',kind:'textarea',required:true},
      {key:'facilities',label:'Équipements (un par ligne)',kind:'list'},
      {key:'latitude',label:'Latitude',kind:'number'},
      {key:'longitude',label:'Longitude',kind:'number'},
      {key:'accent_tone',label:'Couleur d’accent (navy, steel ou amber)',hint:'navy par défaut'},
      {key:'is_main_campus',label:'Centre principal',kind:'boolean'},
    ],
  },
  faq_items: {
    title: 'Questions fréquentes',
    description: 'Questions et réponses officielles destinées aux visiteurs.',
    fields: [
      {key:'id',label:'Identifiant technique',required:true,hint:'Ex. inscription-dossier'},
      {key:'category',label:'Catégorie',required:true,hint:'Inscription, Formations, Auto-école ou Centres'},
      {key:'question',label:'Question',kind:'textarea',required:true},
      {key:'answer',label:'Réponse officielle',kind:'textarea',required:true},
      {key:'sort_order',label:'Ordre d’affichage',kind:'number'},
    ],
  },
  advantages: {
    title: 'Avantages de l’établissement',
    description: 'Arguments institutionnels et pédagogiques validés par la direction.',
    fields: [
      {key:'id',label:'Identifiant technique',required:true,hint:'Ex. accompagnement'},
      {key:'title',label:'Titre officiel',required:true},
      {key:'description',label:'Description',kind:'textarea',required:true},
      {key:'detail_note',label:'Précision complémentaire',kind:'textarea'},
      {key:'sort_order',label:'Ordre d’affichage',kind:'number'},
    ],
  },
  testimonials: {
    title: 'Témoignages',
    description: 'N’ajoute que des témoignages authentiques dont la personne a autorisé explicitement la publication.',
    fields: [
      {key:'id',label:'Identifiant technique',required:true,hint:'Ex. temoignage-001'},
      {key:'author_name',label:'Nom affiché',required:true},
      {key:'role',label:'Qualité / fonction'},
      {key:'program_label',label:'Formation suivie'},
      {key:'centre_label',label:'Centre concerné'},
      {key:'quote',label:'Témoignage exact',kind:'textarea',required:true},
      {key:'consent_confirmed',label:'Consentement explicite à la publication confirmé',kind:'boolean'},
    ],
  },
};

function emptyValue(field: FieldConfig): unknown {
  if (field.kind === 'boolean') return false;
  if (field.kind === 'number') return 0;
  if (field.kind === 'list') return [];
  return '';
}
function formValue(row: Row, field: FieldConfig): unknown {
  const value = row[field.key];
  if (field.kind === 'list') return Array.isArray(value) ? value.join('\n') : '';
  if (field.kind === 'boolean') return Boolean(value);
  return value ?? emptyValue(field);
}
function toPayload(form: Record<string, unknown>, config: ContentConfig) {
  const payload: Record<string, unknown> = {};
  for (const field of config.fields) {
    const value = form[field.key];
    if (field.kind === 'boolean') payload[field.key] = Boolean(value);
    else if (field.kind === 'number') payload[field.key] = value === '' || value === null ? null : Number(value);
    else if (field.kind === 'list') payload[field.key] = String(value ?? '').split('\n').map((v)=>v.trim()).filter(Boolean);
    else payload[field.key] = String(value ?? '').trim();
  }
  return payload;
}
function slugFrom(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80);
}

async function requestRows(kind: ContentKind): Promise<Row[]> {
  if (!supabaseClient || !appConfig.supabaseUrl || !appConfig.supabaseAnonKey) throw new Error('Connexion Supabase indisponible.');
  const {data,error}=await supabaseClient.auth.getSession();
  if(error || !data.session?.access_token) throw new Error('Session expirée. Reconnecte-toi.');
  const url=new URL(`/rest/v1/${kind}`,appConfig.supabaseUrl);
  url.searchParams.set('select','*');
  url.searchParams.set('order',kind==='centres'?'name.asc':kind==='testimonials'?'created_at.desc':'sort_order.asc');
  const response=await fetch(url,{headers:{apikey:appConfig.supabaseAnonKey,Authorization:`Bearer ${data.session.access_token}`}});
  if(!response.ok) throw new Error(`Lecture refusée (${response.status}).`);
  return await response.json() as Row[];
}
async function saveRow(kind: ContentKind, id: string | null, payload: Record<string, unknown>, user: AdminUser) {
  if (!supabaseClient || !appConfig.supabaseUrl || !appConfig.supabaseAnonKey) throw new Error('Connexion Supabase indisponible.');
  const {data,error}=await supabaseClient.auth.getSession();
  if(error || !data.session?.access_token) throw new Error('Session expirée. Reconnecte-toi.');
  const url=new URL(`/rest/v1/${kind}`,appConfig.supabaseUrl);
  if(id) url.searchParams.set('id',`eq.${id}`);
  const response=await fetch(url,{
    method:id?'PATCH':'POST',
    headers:{
      apikey:appConfig.supabaseAnonKey,
      Authorization:`Bearer ${data.session.access_token}`,
      'Content-Type':'application/json',
      Prefer:'return=minimal',
    },
    body:JSON.stringify(kind==='testimonials'?payload:{...payload,updated_at:new Date().toISOString()}),
  });
  if(!response.ok) {
    const detail=await response.text().catch(()=> '');
    throw new Error(`Enregistrement refusé (${response.status}) : ${detail.slice(0,220)}`);
  }
  const audit=await fetch(new URL('/rest/v1/audit_logs',appConfig.supabaseUrl),{
    method:'POST',
    headers:{apikey:appConfig.supabaseAnonKey,Authorization:`Bearer ${data.session.access_token}`,'Content-Type':'application/json',Prefer:'return=minimal'},
    body:JSON.stringify({
      actor_user_id:user.id,actor_name:user.fullName,actor_email:user.email,
      target:kind,action_type:payload.is_published?'publication':'brouillon',
      summary:`${id?'Mise à jour':'Création'} d’un contenu institutionnel (${kind}).`,
    }),
  });
  if(!audit.ok) throw new Error('Le contenu est enregistré, mais le journal de suivi n’a pas pu être mis à jour.');
}
async function deleteRow(kind: ContentKind, id: string, user: AdminUser) {
  if (!supabaseClient || !appConfig.supabaseUrl || !appConfig.supabaseAnonKey) throw new Error('Connexion Supabase indisponible.');
  const {data,error}=await supabaseClient.auth.getSession();
  if(error || !data.session?.access_token) throw new Error('Session expirée. Reconnecte-toi.');
  const url=new URL(`/rest/v1/${kind}`,appConfig.supabaseUrl);
  url.searchParams.set('id',`eq.${id}`);
  const response=await fetch(url,{method:'DELETE',headers:{apikey:appConfig.supabaseAnonKey,Authorization:`Bearer ${data.session.access_token}`,Prefer:'return=minimal'}});
  if(!response.ok) throw new Error(`Suppression refusée (${response.status}).`);
  await fetch(new URL('/rest/v1/audit_logs',appConfig.supabaseUrl),{
    method:'POST',
    headers:{apikey:appConfig.supabaseAnonKey,Authorization:`Bearer ${data.session.access_token}`,'Content-Type':'application/json',Prefer:'return=minimal'},
    body:JSON.stringify({actor_user_id:user.id,actor_name:user.fullName,actor_email:user.email,target:kind,action_type:'annulation',summary:`Suppression d’un contenu institutionnel (${kind}, identifiant ${id}).`}),
  });
}
async function setPublished(kind: ContentKind, id: string, published: boolean, user: AdminUser) {
  const row=await requestRows(kind).then((rows)=>rows.find((item)=>item.id===id));
  if(!row) throw new Error('Contenu introuvable.');
  if(kind==='testimonials' && published && row.consent_confirmed!==true) throw new Error('Impossible de publier : le consentement explicite doit être confirmé.');
  await saveRow(kind,id,{is_published:published},user);
}

interface Props { kind: ContentKind; user: AdminUser; storeVersion: number; }
export function AdminInstitutionContentSection({kind,user,storeVersion}:Props) {
  void storeVersion;
  const config=CONFIG[kind];
  const [rows,setRows]=useState<Row[]>([]);
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const [form,setForm]=useState<Record<string,unknown>>({});
  const [creating,setCreating]=useState(false);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [feedback,setFeedback]=useState<string|null>(null);
  const [error,setError]=useState<string|null>(null);
  const selected=useMemo(()=>rows.find((row)=>row.id===selectedId)??null,[rows,selectedId]);

  async function refresh(preferred?:string|null) {
    setLoading(true);
    try {
      const next=await requestRows(kind);
      setRows(next);
      const id=preferred && next.some((r)=>r.id===preferred)?preferred:next[0]?.id??null;
      setSelectedId(id);
      const row=next.find((r)=>r.id===id);
      setForm(row?{...Object.fromEntries(config.fields.map((f)=>[f.key,formValue(row,f)])),is_published:Boolean(row.is_published)}:{...Object.fromEntries(config.fields.map((f)=>[f.key,emptyValue(f)]),),is_published:false});
      setError(null);
    } catch(reason) {setError(reason instanceof Error?reason.message:'Chargement impossible.');}
    finally {setLoading(false);}
  }
  useEffect(()=>{void refresh();},[kind]);

  function startCreate() {
    setCreating(true);setSelectedId(null);setFeedback(null);
    setForm(Object.fromEntries(config.fields.map((f)=>[f.key,emptyValue(f)])));
    setForm((current)=>({...current,id:'',...(kind==='centres'?{accent_tone:'navy'}:{}),...(kind==='faq_items'||kind==='advantages'?{sort_order:0}:{}),is_published:false}));
  }
  function choose(row:Row) {
    setCreating(false);setSelectedId(row.id);setFeedback(null);
    setForm({...Object.fromEntries(config.fields.map((f)=>[f.key,formValue(row,f)])),is_published:Boolean(row.is_published)});
  }
  function update(key:string,value:unknown) {setForm((current)=>({...current,[key]:value}));}

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setSaving(true);setError(null);setFeedback(null);
    try {
      const payload=toPayload(form,config);
      payload.is_published=Boolean(form.is_published);
      const id=String(payload.id??'').trim();
      if(!id) throw new Error('Un identifiant technique est obligatoire.');
      if(kind==='centres') {
        const slug=String(payload.slug??'').trim() || slugFrom(String(payload.name??''));
        payload.slug=slug;
        if(!payload.slug) throw new Error('Le nom ou le slug du centre est obligatoire.');
      }
      if(kind==='testimonials' && payload.is_published===true && payload.consent_confirmed!==true) throw new Error('Confirme le consentement explicite avant publication.');
      if(kind==='centres' && payload.is_published===true && (!payload.name || !payload.address || !payload.phone)) throw new Error('Un centre doit avoir son nom, son adresse et son téléphone avant publication.');
      await saveRow(kind,creating?null:id,payload,user);
      await refresh(id);
      setCreating(false);setFeedback('Contenu enregistré dans Supabase.');
    } catch(reason) {setError(reason instanceof Error?reason.message:'Enregistrement impossible.');}
    finally {setSaving(false);}
  }

  async function removeItem(row:Row) {
    if(!window.confirm('Supprimer définitivement cet élément ? Cette action est irréversible.')) return;
    setSaving(true);setError(null);setFeedback(null);
    try {await deleteRow(kind,row.id,user);await refresh(null);setCreating(false);setFeedback('Élément supprimé définitivement.');}
    catch(reason){setError(reason instanceof Error?reason.message:'Suppression impossible.');}
    finally{setSaving(false);}
  }

  async function togglePublication(row:Row) {
    setSaving(true);setError(null);setFeedback(null);
    try {await setPublished(kind,row.id,!row.is_published,user);await refresh(row.id);setFeedback(row.is_published?'Contenu retiré du site public.':'Contenu publié.');}
    catch(reason){setError(reason instanceof Error?reason.message:'Changement de statut impossible.');}
    finally{setSaving(false);}
  }

  return <div className="space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
      <div><h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)]">{config.title}</h1><p className="text-sm text-[var(--color-text-secondary)]">{config.description}</p></div>
      <button type="button" onClick={startCreate} className="min-h-[40px] px-4 rounded-[var(--radius-md)] bg-[var(--color-accent-600)] text-white text-sm font-semibold">Ajouter un élément</button>
    </div>
    {feedback&&<p role="status" className="p-3 rounded border border-emerald-200 bg-emerald-50 text-sm text-emerald-800">{feedback}</p>}
    {error&&<p role="alert" className="p-3 rounded border border-red-200 bg-red-50 text-sm text-red-800">{error}</p>}
    {loading?<p className="p-8 text-sm">Chargement des contenus…</p>:<div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-4 bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] divide-y divide-[var(--color-border)]">
        {rows.length===0?<p className="p-5 text-sm text-[var(--color-text-secondary)]">Aucun contenu enregistré. La base reste vide pour ne pas publier d’informations inventées.</p>:rows.map((row)=><button key={row.id} type="button" onClick={()=>choose(row)} className={`w-full text-left p-4 hover:bg-[var(--color-bg-page)] ${selectedId===row.id?'bg-[var(--color-brand-50)]':''}`}>
          <strong className="block text-sm text-[var(--color-brand-950)]">{String(row.name??row.question??row.title??row.author_name??row.id)}</strong>
          <span className="text-xs text-[var(--color-text-muted)]">{row.is_published?'Publié':'Brouillon non publié'}</span>
        </button>)}
      </div>
      <div className="lg:col-span-8">
        {(creating||selected)&&<form onSubmit={submit} className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3"><h2 className="font-display font-semibold text-lg">{creating?'Nouvel élément':String(selected?.name??selected?.question??selected?.title??selected?.author_name??'Modifier le contenu')}</h2>{selected&&<span className={`text-xs px-2 py-1 rounded ${selected.is_published?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-700'}`}>{selected.is_published?'Publié':'Brouillon'}</span>}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {config.fields.map((field)=>{
              const value=form[field.key]??emptyValue(field);
              if(field.kind==='boolean') return <label key={field.key} className="sm:col-span-2 flex items-start gap-3 text-sm"><input type="checkbox" checked={Boolean(value)} onChange={(e)=>update(field.key,e.target.checked)} className="mt-1"/><span><strong>{field.label}</strong></span></label>;
              return <label key={field.key} className={`text-sm font-medium space-y-1 ${field.kind==='textarea'||field.kind==='list'?'sm:col-span-2':''}`}>
                <span>{field.label}{field.required?' *':''}</span>
                {field.kind==='textarea'||field.kind==='list'?<textarea required={field.required} rows={field.kind==='list'?3:4} value={String(value)} onChange={(e)=>update(field.key,e.target.value)} className="w-full px-3 py-2 rounded border border-[var(--color-border-strong)]"/>:<input required={field.required} type={field.kind==='number'?'number':'text'} step={field.kind==='number'&&['latitude','longitude'].includes(field.key)?'any':'1'} value={String(value)} onChange={(e)=>update(field.key,field.kind==='number'?(e.target.value===''?'':Number(e.target.value)):e.target.value)} className="w-full min-h-[42px] px-3 rounded border border-[var(--color-border-strong)]"/>}
                {field.hint&&<span className="block text-xs text-[var(--color-text-muted)]">{field.hint}</span>}
              </label>;
            })}
          </div>
          <label className="flex items-center gap-3 text-sm border-t pt-4"><input type="checkbox" checked={Boolean(form.is_published)} onChange={(e)=>update('is_published',e.target.checked)}/><span>Publier cet élément (il sera visible lorsque les données officielles seront activées)</span></label>
          {kind==='testimonials'&&<p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded p-3">La publication d’un témoignage est bloquée sans confirmation explicite du consentement de la personne concernée.</p>}
          <div className="flex flex-wrap gap-2"><button type="submit" disabled={saving} className="min-h-[40px] px-4 rounded bg-[var(--color-accent-600)] text-white text-sm font-semibold">{saving?'Enregistrement…':'Enregistrer'}</button>{selected&&<button type="button" disabled={saving} onClick={()=>void togglePublication(selected)} className="min-h-[40px] px-4 rounded border text-sm">{selected.is_published?'Retirer du site':'Publier'}</button>}<button type="button" disabled={saving} onClick={()=>void removeItem(selected)} className="min-h-[40px] px-4 rounded border border-red-200 text-red-700 text-sm">Supprimer définitivement</button><button type="button" disabled={saving} onClick={()=>{setCreating(false);setSelectedId(null);setForm({});}} className="min-h-[40px] px-4 rounded border text-sm">Fermer</button></div>
        </form>}
      </div>
    </div>}
    <p className="text-xs text-[var(--color-text-muted)]">Les contenus enregistrés sont protégés par les règles d’administration Supabase. Les changements sont journalisés. Aucun contenu fictif n’est créé automatiquement.</p>
  </div>;
}
