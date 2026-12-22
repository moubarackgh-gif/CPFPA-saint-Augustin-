import {
  BarChart3,
  BookOpen,
  ExternalLink,
  History,
  LayoutDashboard,
  Link2,
  LogOut,
  Megaphone,
  Menu,
  Mail,
  Phone,
  Settings,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { APP_ROUTES } from '../../../app/routes';
import { DEMO_INSTITUTION } from '../../../data/demo/institution';
import type { AdminUser } from '../../../types/admin';

export type AdminSectionId =
  | 'dashboard'
  | 'statistics'
  | 'formations'
  | 'carousel'
  | 'contacts'
  | 'messages'
  | 'announcements'
  | 'registration_links'
  | 'history'
  | 'settings'
  | 'centres'
  | 'faq'
  | 'advantages'
  | 'testimonials';

export const ADMIN_NAV_ITEMS: Array<{
  id: AdminSectionId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'statistics', label: 'Statistiques', icon: BarChart3 },
  { id: 'formations', label: 'Formations', icon: BookOpen },
  { id: 'centres', label: 'Centres', icon: BookOpen },
  { id: 'faq', label: 'FAQ', icon: BookOpen },
  { id: 'advantages', label: 'Avantages', icon: BookOpen },
  { id: 'testimonials', label: 'Témoignages', icon: BookOpen },
  { id: 'carousel', label: 'Formations à la une', icon: SlidersHorizontal },
  { id: 'contacts', label: 'Coordonnées', icon: Phone },
  { id: 'messages', label: 'Messages reçus', icon: Mail },
  { id: 'announcements', label: 'Annonces', icon: Megaphone },
  { id: 'registration_links', label: "Liens d'inscription", icon: Link2 },
  { id: 'history', label: 'Historique', icon: History },
  { id: 'settings', label: 'Paramètres autorisés', icon: Settings },
];

interface AdminLayoutProps {
  user: AdminUser;
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AdminLayout({
  user,
  activeSection,
  onSelectSection,
  onLogout,
  children,
}: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeLabel =
    ADMIN_NAV_ITEMS.find((item) => item.id === activeSection)?.label ?? 'Tableau de bord';

  function handleSelect(id: AdminSectionId) {
    onSelectSection(id);
    setSidebarOpen(false);
  }

  return (
    <div className="min-h-screen flex bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      {/* Voile mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Barre latérale administrative */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[var(--color-brand-950)] text-white flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <Link
            to={APP_ROUTES.home}
            className="font-display font-bold text-base tracking-tight text-white whitespace-nowrap"
          >
            {DEMO_INSTITUTION.shortWordmark}
          </Link>
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navigation Directeur général" className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-sm font-medium transition-colors cursor-pointer text-left min-h-[40px] ${
                  active
                    ? 'bg-[var(--color-accent-600)] text-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="text-xs space-y-0.5">
            <p className="font-semibold text-white truncate">{user.fullName}</p>
            <p className="text-white/65 truncate">{user.roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-[var(--radius-md)] border border-white/25 text-white hover:bg-white/10 cursor-pointer min-h-[38px] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Fermer la session</span>
          </button>
        </div>
      </aside>

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[var(--color-border)] px-4 md:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Ouvrir le menu Directeur général"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-brand-900)] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[var(--color-text-muted)] hidden sm:inline whitespace-nowrap">
                Directeur général
              </span>
              <span className="text-[var(--color-border-strong)] hidden sm:inline">/</span>
              <span className="font-display font-semibold text-[var(--color-brand-950)] truncate">
                {activeLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={APP_ROUTES.home}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[var(--radius-md)] border border-[var(--color-border-strong)] text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)] whitespace-nowrap shrink-0 min-h-[38px] transition-colors"
            >
              <span>Voir le site public</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-[1280px] w-full mx-auto space-y-6">
          {/* Bandeau permanent de transparence démonstration */}
          <div className="rounded-[var(--radius-md)] border border-[var(--color-accent-100)] bg-[var(--color-accent-50)] px-4 py-2.5 text-xs text-[var(--color-accent-700)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <span>
              <strong>Connexion sécurisée active :</strong> accès par Supabase Auth (e-mail et mot de passe). Formations, centres, FAQ, avantages, témoignages, carrousel, coordonnées, annonces, messages et journal sont reliés à Supabase. Les statistiques de fréquentation sont désormais lues depuis Supabase. Les inscriptions confirmées restent indisponibles tant que la plateforme externe n’est pas synchronisée.
            </span>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
