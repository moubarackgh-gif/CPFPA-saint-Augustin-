import { useEffect, useState } from 'react';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { subscribeDemoStore } from '../../repositories/demo/demoStore';
import { AdminAnnouncementsSection } from './components/AdminAnnouncementsSection';
import { AdminAuditHistorySection } from './components/AdminAuditHistorySection';
import { AdminCarouselSection } from './components/AdminCarouselSection';
import { AdminContactsSection } from './components/AdminContactsSection';
import { AdminDashboardSection } from './components/AdminDashboardSection';
import { AdminFormationsSection } from './components/AdminFormationsSection';
import { AdminLayout } from './components/AdminLayout';
import type { AdminSectionId } from './components/AdminLayout';
import { AdminLoginGate } from './components/AdminLoginGate';
import { AdminMfaGate } from './components/AdminMfaGate';
import { AdminRegistrationLinksSection } from './components/AdminRegistrationLinksSection';
import { AdminSettingsSection } from './components/AdminSettingsSection';
import { AdminStatisticsSection } from './components/AdminStatisticsSection';
import { useAdminAuth } from './hooks/useAdminAuth';

export function AdministrationPage() {
  useDocumentMeta({
    title: 'Administration — CPFPA Saint-Augustin',
    description: 'Espace privé de gestion réservé aux administrateurs autorisés.',
    noIndex: true,
  });

  const { user, loading, error, signIn, signOut, mfaChallenge, verifyMfa } = useAdminAuth();
  const [activeSection, setActiveSection] = useState<AdminSectionId>('dashboard');
  const [storeVersion, setStoreVersion] = useState(0);

  useEffect(() => subscribeDemoStore(() => setStoreVersion((v) => v + 1)), []);

  if (mfaChallenge) {
    return (
      <AdminMfaGate
        challenge={mfaChallenge}
        loading={loading}
        error={error}
        onVerify={verifyMfa}
        onCancel={() => void signOut()}
      />
    );
  }

  if (loading && !user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[var(--color-bg-page)] px-4">
        <p role="status" className="text-sm text-[var(--color-text-secondary)]">Vérification sécurisée de la session…</p>
      </main>
    );
  }

  if (!user) {
    return <AdminLoginGate onSubmit={signIn} loading={loading} error={error} />;
  }

  return (
    <AdminLayout
      user={user}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      onLogout={() => {
        void signOut();
        setActiveSection('dashboard');
      }}
    >
      {activeSection === 'dashboard' && (
        <AdminDashboardSection user={user} storeVersion={storeVersion} onNavigateStatistics={() => setActiveSection('statistics')} />
      )}
      {activeSection === 'statistics' && <AdminStatisticsSection user={user} storeVersion={storeVersion} />}
      {activeSection === 'formations' && <AdminFormationsSection user={user} storeVersion={storeVersion} />}
      {activeSection === 'carousel' && <AdminCarouselSection user={user} storeVersion={storeVersion} />}
      {activeSection === 'contacts' && <AdminContactsSection user={user} storeVersion={storeVersion} />}
      {activeSection === 'announcements' && <AdminAnnouncementsSection user={user} storeVersion={storeVersion} />}
      {activeSection === 'registration_links' && <AdminRegistrationLinksSection user={user} storeVersion={storeVersion} />}
      {activeSection === 'history' && <AdminAuditHistorySection storeVersion={storeVersion} />}
      {activeSection === 'settings' && <AdminSettingsSection user={user} />}
    </AdminLayout>
  );
}
