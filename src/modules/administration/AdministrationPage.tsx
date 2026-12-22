import { useEffect, useState } from 'react';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { subscribeDemoStore } from '../../repositories/demo/demoStore';
import type { AdminUser } from '../../types/admin';
import { AdminAnnouncementsSection } from './components/AdminAnnouncementsSection';
import { AdminAuditHistorySection } from './components/AdminAuditHistorySection';
import { AdminCarouselSection } from './components/AdminCarouselSection';
import { AdminContactsSection } from './components/AdminContactsSection';
import { AdminDashboardSection } from './components/AdminDashboardSection';
import { AdminFormationsSection } from './components/AdminFormationsSection';
import { AdminLayout } from './components/AdminLayout';
import type { AdminSectionId } from './components/AdminLayout';
import { AdminLoginGate } from './components/AdminLoginGate';
import { AdminRegistrationLinksSection } from './components/AdminRegistrationLinksSection';
import { AdminSettingsSection } from './components/AdminSettingsSection';
import { AdminStatisticsSection } from './components/AdminStatisticsSection';

/**
 * Espace d'administration privé (mode démonstration local dans cette étape).
 * La session est conservée uniquement en mémoire React et jamais stockée comme
 * jeton d'authentification persistant dans localStorage.
 */
export function AdministrationPage() {
  useDocumentMeta({
    title: 'Administration — Institut Horizon Formation',
    description: 'Espace privé de gestion réservé aux administrateurs autorisés.',
    noIndex: true,
  });

  const [user, setUser] = useState<AdminUser | null>(null);
  const [activeSection, setActiveSection] = useState<AdminSectionId>('dashboard');
  const [storeVersion, setStoreVersion] = useState(0);

  useEffect(() => {
    return subscribeDemoStore(() => {
      setStoreVersion((v) => v + 1);
    });
  }, []);

  if (!user) {
    return <AdminLoginGate onLogin={setUser} />;
  }

  return (
    <AdminLayout
      user={user}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      onLogout={() => {
        setUser(null);
        setActiveSection('dashboard');
      }}
    >
      {activeSection === 'dashboard' && (
        <AdminDashboardSection
          user={user}
          storeVersion={storeVersion}
          onNavigateStatistics={() => setActiveSection('statistics')}
        />
      )}
      {activeSection === 'statistics' && (
        <AdminStatisticsSection user={user} storeVersion={storeVersion} />
      )}
      {activeSection === 'formations' && (
        <AdminFormationsSection user={user} storeVersion={storeVersion} />
      )}
      {activeSection === 'carousel' && (
        <AdminCarouselSection user={user} storeVersion={storeVersion} />
      )}
      {activeSection === 'contacts' && (
        <AdminContactsSection user={user} storeVersion={storeVersion} />
      )}
      {activeSection === 'announcements' && (
        <AdminAnnouncementsSection user={user} storeVersion={storeVersion} />
      )}
      {activeSection === 'registration_links' && (
        <AdminRegistrationLinksSection user={user} storeVersion={storeVersion} />
      )}
      {activeSection === 'history' && (
        <AdminAuditHistorySection storeVersion={storeVersion} />
      )}
      {activeSection === 'settings' && <AdminSettingsSection user={user} />}
    </AdminLayout>
  );
}
