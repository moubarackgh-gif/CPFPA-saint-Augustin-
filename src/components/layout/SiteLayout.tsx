import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { trackEvent } from '../../modules/analytics/analyticsService';
import { AssistantWidget } from '../assistant/AssistantWidget';
import { Footer } from './Footer';
import { Header } from './Header';

export function SiteLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    trackEvent('page_view', { path: pathname });
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      {pathname !== '/assistant' && <Header />}
      <main className="flex-1">
        <Outlet />
      </main>
      {pathname !== '/assistant' && <Footer />}
      <AssistantWidget />
    </div>
  );
}
