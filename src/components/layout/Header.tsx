import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { APP_ROUTES, MAIN_NAV_ITEMS, buildRegistrationHref } from '../../app/routes';
import { LinkButton } from '../ui/Button';

// Remplacer uniquement cette URL pour changer le logo ultérieurement.
const INSTITUTION_LOGO_URL = 'https://i.ibb.co/pBLQfKGq/file-000000004a44921091daa57dbd7f69b5.png';

export function Header() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function isActive(to: string, exact?: boolean): boolean {
    if (exact) return pathname === to;
    return pathname === to || pathname.startsWith(`${to}/`);
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[var(--color-border)]">
      <div className="site-container min-h-16 md:h-[72px] py-2 md:py-0 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1 : Identité de l'établissement */}
        <Link
          to={APP_ROUTES.home}
          aria-label="CPFPA Saint-Augustin — Accueil"
          className="flex flex-1 lg:flex-none items-center gap-2 min-w-0"
        >
          <img
            src={INSTITUTION_LOGO_URL}
            alt=""
            aria-hidden="true"
            className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 object-contain shrink-0"
          />
          <span className="flex min-w-0 flex-col self-stretch justify-end leading-tight max-w-[min(68vw,420px)] pb-0.5">
            <span className="mb-1 text-[7px] sm:text-[9px] md:text-[10px] font-semibold tracking-[0.08em] leading-tight text-[var(--color-text-secondary)] whitespace-nowrap">
              FORMATION • PROFESSIONNALISME • COMPÉTENCES
            </span>
            <span className="font-display font-bold text-[10px] sm:text-sm md:text-base tracking-tight leading-tight text-[var(--color-brand-900)] whitespace-nowrap">
              CPFPA SAINT AUGUSTIN
            </span>
          </span>
        </Link>

        {/* Zone 2 : Navigation principale bureau */}
        <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-7">
          {MAIN_NAV_ITEMS.map((item) => {
            const active = isActive(item.to, item.exact);
            return (
              <Link
                key={item.to}
                to={item.to}
                data-active={active ? 'true' : 'false'}
                aria-current={active ? 'page' : undefined}
                className={`nav-link-underline text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[var(--color-brand-950)]'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-brand-900)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3 : Action principale + menu mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <LinkButton to={buildRegistrationHref()} variant="accent" size="sm">
            S'inscrire
          </LinkButton>

          <button
            type="button"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)] cursor-pointer transition-colors"
          >
            {menuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Menu hamburger mobile */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Navigation mobile"
          className="lg:hidden bg-white border-t border-[var(--color-border)]"
        >
          <div className="site-container py-4 flex flex-col divide-y divide-[var(--color-border)]">
            {MAIN_NAV_ITEMS.map((item) => {
              const active = isActive(item.to, item.exact);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`py-3.5 text-base font-medium transition-colors ${
                    active ? 'text-[var(--color-accent-700)]' : 'text-[var(--color-brand-950)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-4">
              <LinkButton
                to={buildRegistrationHref()}
                variant="accent"
                size="md"
                className="w-full"
              >
                S'inscrire à une formation
              </LinkButton>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
