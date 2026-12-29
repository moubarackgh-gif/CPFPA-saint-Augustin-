import { Bot, Send, Sparkles, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const API = 'https://cpfpa-assistant-api.moubarackgh.workers.dev';
type Message = { id: number; role: 'user' | 'assistant'; content: string };

const WELCOME = 'Bonjour et bienvenue au CPFPA SAINT AUGUSTIN ! 👋\n\nJe suis votre assistant virtuel. Je peux vous renseigner sur les formations, les tarifs publiés, les conditions d’admission, les centres et les inscriptions.\n\nQue souhaitez-vous savoir ?';
const SUGGESTIONS = ['Quelles formations proposez-vous ?', 'Quels sont les tarifs ?', 'Comment m’inscrire ?', 'Où se trouvent vos centres ?'];

function MessageContent({ content }: { content: string }) {
  return (
    <span className="whitespace-pre-wrap break-words">
      {content.split(/(https?:\/\/[^\s]+)/g).map((part, index) =>
        /^https?:\/\//i.test(part) ? (
          <a key={index} href={part.replace(/[),.!?]+$/, '')} target="_blank" rel="noreferrer" className="break-all text-[var(--color-accent-700)] underline underline-offset-2">{part}</a>
        ) : <span key={index}>{part}</span>,
      )}
    </span>
  );
}

export function AssistantWidget() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const fullPage = pathname === '/assistant';
  const [open, setOpen] = useState(fullPage);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ id: 1, role: 'assistant', content: WELCOME }]);
  const nextId = useRef(2);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOpen(fullPage);
  }, [fullPage]);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      inputRef.current?.focus();
    }
  }, [open, messages, busy]);

  async function sendMessage(value: string) {
    const content = value.trim();
    if (!content || busy) return;
    const userMessage: Message = { id: nextId.current++, role: 'user', content };
    const history = [...messages, userMessage];
    setMessages(history);
    setDraft('');
    setBusy(true);
    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-8).map(({ role, content: text }) => ({ role, content: text })) }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(typeof payload?.error === 'string' ? payload.error : 'Le service est momentanément indisponible. Réessayez.');
      if (typeof payload?.answer !== 'string' || !payload.answer.trim()) throw new Error('Je n’ai pas pu préparer une réponse. Vous pouvez reformuler votre question.');
      setMessages((current) => [...current, { id: nextId.current++, role: 'assistant', content: payload.answer }]);
    } catch (error) {
      setMessages((current) => [...current, {
        id: nextId.current++,
        role: 'assistant',
        content: error instanceof Error ? error.message : 'La connexion à l’assistant est momentanément interrompue. Veuillez réessayer.',
      }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {open && (
        <section aria-label="Assistant virtuel du CPFPA" className={fullPage ? 'fixed inset-0 z-[60] flex h-[100dvh] min-h-0 w-screen max-w-none flex-col overflow-hidden border-0 bg-white shadow-none' : 'fixed inset-0 z-[60] flex h-[100dvh] min-h-0 w-screen max-w-none flex-col overflow-hidden border-0 bg-white shadow-none sm:inset-auto sm:bottom-24 sm:right-4 sm:h-[min(70vh,620px)] sm:w-[calc(100vw-2rem)] sm:max-w-[400px] sm:rounded-2xl sm:border sm:border-[var(--color-border)] sm:shadow-2xl'}>
          <header className="flex shrink-0 items-center justify-between gap-3 bg-[var(--color-brand-950)] px-4 py-4 pt-[max(1rem,env(safe-area-inset-top))] text-white sm:pt-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15"><Bot className="h-6 w-6" aria-hidden="true" /></span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">Assistant CPFPA</p>
                <p className="text-xs text-white/75">Informations officielles · En ligne</p>
              </div>
            </div>
            <button type="button" onClick={() => { if (fullPage) navigate('/'); else setOpen(false); }} aria-label="Fermer l’assistant" className="rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white"><X className="h-5 w-5" aria-hidden="true" /></button>
          </header>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-slate-50 px-3 py-4 sm:px-4">
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500"><Sparkles className="h-3 w-3" aria-hidden="true" />Réponses basées sur les informations publiées par l’établissement</div>
            {messages.map((message) => (
              <div key={message.id} className={'flex items-end gap-2 ' + (message.role === 'user' ? 'justify-end' : 'justify-start')}>
                {message.role === 'assistant' && <span className="mb-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-900)] text-white"><Bot className="h-4 w-4" aria-hidden="true" /></span>}
                <div className={'max-w-[85%] rounded-2xl px-3.5 py-3 text-sm leading-relaxed shadow-sm ' + (message.role === 'user' ? 'rounded-br-sm bg-[var(--color-brand-900)] text-white' : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800')}>
                  <MessageContent content={message.content} />
                </div>
                {message.role === 'user' && <span className="mb-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600"><UserRound className="h-4 w-4" aria-hidden="true" /></span>}
              </div>
            ))}
            {messages.length === 1 && <div className="flex flex-wrap gap-2 pl-9">{SUGGESTIONS.map((item) => <button key={item} type="button" onClick={() => void sendMessage(item)} disabled={busy} className="rounded-full border border-[var(--color-border)] bg-white px-3 py-2 text-left text-xs text-[var(--color-brand-900)] transition hover:border-[var(--color-accent-600)] hover:bg-amber-50 disabled:opacity-50">{item}</button>)}</div>}
            {busy && <div className="pl-9 text-xs text-slate-500" role="status">L’assistant prépare sa réponse…</div>}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={(event) => { event.preventDefault(); void sendMessage(draft); }} className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <input ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Écrivez votre question…" maxLength={1200} aria-label="Votre question" className="min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-accent-600)] focus:ring-2 focus:ring-amber-100" />
            <button type="submit" disabled={busy || !draft.trim()} aria-label="Envoyer le message" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-900)] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"><Send className="h-4 w-4" aria-hidden="true" /></button>
          </form>
          <p className="bg-white px-3 pb-2 text-center text-[10px] text-slate-400">Pour une situation particulière, vous pouvez contacter directement le secrétariat.</p>
        </section>
      )}
      {!open && !fullPage && <button type="button" onClick={() => setOpen(true)} aria-label="Ouvrir l’assistant CPFPA" aria-expanded={false} title="Discuter avec l’assistant CPFPA" className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-brand-900)] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent-600)] sm:right-6">
        <Bot className="h-7 w-7" aria-hidden="true" />
      </button>}
    </>
  );
}
