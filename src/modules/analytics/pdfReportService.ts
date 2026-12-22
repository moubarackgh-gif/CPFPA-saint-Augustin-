import { jsPDF } from 'jspdf';
import { DEMO_INSTITUTION } from '../../data/demo/institution';
import type { AdminDashboardSnapshot } from '../../types/admin';

/**
 * Exporte un rapport mensuel / périodique des statistiques au format PDF.
 * Identifie explicitement les données de démonstration et l'état réel des inscriptions confirmées.
 */
export function exportAnalyticsPdfReport(snapshot: AdminDashboardSnapshot): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const now = new Date();
  const dateTag = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const fileName = `rapport-horizon-formation-${dateTag}.pdf`;

  const margin = 18;
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // En-tête institutionnel
  doc.setFillColor(15, 41, 66);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(DEMO_INSTITUTION.name, margin, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Rapport d'activité — ${snapshot.periodLabel}`, margin, 23);
  doc.text(`Généré le ${now.toLocaleDateString('fr-FR')}`, pageWidth - margin, 23, {
    align: 'right',
  });

  y = 44;

  // Bandeau d'avertissement données fictives
  if (snapshot.isDemoData) {
    doc.setFillColor(251, 241, 230);
    doc.rect(margin, y, pageWidth - margin * 2, 14, 'F');
    doc.setTextColor(148, 75, 12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(
      'AVERTISSEMENT : RAPPORT PRODUIT À PARTIR DE DONNÉES FICTIVES DE DÉMONSTRATION',
      margin + 4,
      y + 6,
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(
      'Ces chiffres sont fournis à titre illustratif et ne représentent pas le trafic réel.',
      margin + 4,
      y + 11,
    );
    y += 22;
  }

  // Synthèse des indicateurs clés
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('1. Synthèse de la période', margin, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const summaryRows = [
    ['Visiteurs sur la période', String(snapshot.current.visitors)],
    ['Pages vues totales', String(snapshot.current.pageViews)],
    ['Clics sur « S’inscrire » (intentions)', String(snapshot.current.registrationClicks)],
    ['Clics WhatsApp', String(snapshot.current.whatsappClicks)],
    ['Clics sur les adresses e-mail', String(snapshot.current.emailClicks)],
    [
      'Inscriptions confirmées',
      snapshot.current.confirmedRegistrationsAvailable
        ? String(snapshot.current.confirmedRegistrationsCount ?? 0)
        : 'Données non disponibles (plateforme externe non connectée)',
    ],
  ];

  for (const [label, value] of summaryRows) {
    doc.setTextColor(71, 85, 105);
    doc.text(label, margin, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(value, pageWidth - margin, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + 2, pageWidth - margin, y + 2);
    y += 8;
  }

  y += 6;
  doc.setTextColor(148, 75, 12);
  doc.setFontSize(8.5);
  doc.text(
    'Note : Un clic sur « S’inscrire » ne constitue jamais une inscription confirmée.',
    margin,
    y,
  );
  y += 10;

  // Formations les plus consultées
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('2. Formations les plus consultées', margin, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  if (snapshot.topFormations.length === 0) {
    doc.setTextColor(100, 116, 139);
    doc.text('Aucune donnée disponible pour cette période.', margin, y);
    y += 8;
  } else {
    for (const item of snapshot.topFormations.slice(0, 6)) {
      doc.setTextColor(51, 65, 85);
      doc.text(item.label, margin, y);
      doc.setTextColor(15, 23, 42);
      doc.text(`${item.count} vues`, pageWidth - margin, y, { align: 'right' });
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + 2, pageWidth - margin, y + 2);
      y += 7.5;
    }
  }

  y += 8;

  // Répartition par appareils
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('3. Répartition par type d’appareil', margin, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  for (const dev of snapshot.deviceBreakdown) {
    doc.setTextColor(51, 65, 85);
    doc.text(dev.name, margin, y);
    doc.setTextColor(15, 23, 42);
    doc.text(`${dev.value} visites`, pageWidth - margin, y, { align: 'right' });
    y += 6.5;
  }

  // Pied de page
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.text(
    `${DEMO_INSTITUTION.name} — Document administratif généré depuis le portail vitrine.`,
    margin,
    284,
  );

  doc.save(fileName);
  return fileName;
}
