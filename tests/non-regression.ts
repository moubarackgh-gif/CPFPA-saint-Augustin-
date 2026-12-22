import assert from 'node:assert/strict';
import {
  buildWhatsappHref,
  clampCarouselInterval,
  isValidEmail,
  isValidHttpUrl,
  isValidPhone,
  sanitizeExternalUrl,
  sanitizePlainText,
} from '../src/utils/validation.ts';
import { DEMO_CENTRES } from '../src/data/demo/centres.ts';
import { DEMO_FORMATIONS } from '../src/data/demo/formations.ts';
import { createInitialDemoStore } from '../src/data/demo/adminSeed.ts';

let passed = 0;

function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`OK  ${name}`);
}

// 1. Validation des URL externes (blocage des schémas dangereux)
test('URL HTTP/HTTPS acceptées et schémas dangereux bloqués', () => {
  assert.equal(isValidHttpUrl('https://inscription.example.org/form'), true);
  assert.equal(isValidHttpUrl('http://localhost:3000/test'), true);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isValidHttpUrl('not-a-url'), false);
  assert.equal(sanitizeExternalUrl('javascript:void(0)'), null);
});

// 2. Validation e-mail / téléphone / texte brut
test('Validation des coordonnées (e-mail, téléphone, WhatsApp, texte)', () => {
  assert.equal(isValidEmail('contact@horizon-formation.example'), true);
  assert.equal(isValidEmail('invalide@'), false);
  assert.equal(isValidPhone('+229 01 00 00 01 00'), true);
  assert.equal(isValidPhone('1234'), false);
  assert.equal(
    buildWhatsappHref('+229 01 00 00 01 01', 'Bonjour'),
    'https://wa.me/2290100000101?text=Bonjour',
  );
  assert.equal(sanitizePlainText('<b>Bonjour</b>'), 'bBonjour/b');
});

// 3. Borne stricte du carrousel (15 à 20 secondes)
test('Durée du carrousel bornée entre 15 et 20 secondes', () => {
  assert.equal(clampCarouselInterval(5), 15);
  assert.equal(clampCarouselInterval(15), 15);
  assert.equal(clampCarouselInterval(18), 18);
  assert.equal(clampCarouselInterval(25), 20);
  assert.equal(clampCarouselInterval(Number.NaN), 15);
});

// 4. Intégrité des données de démonstration
test('Six formations et trois centres cohérents', () => {
  assert.equal(DEMO_FORMATIONS.length, 6);
  assert.equal(DEMO_CENTRES.length, 3);
  const centreIds = new Set(DEMO_CENTRES.map((c) => c.id));
  for (const formation of DEMO_FORMATIONS) {
    assert.ok(formation.slug.length > 0);
    assert.ok(formation.centreIds.length >= 1);
    for (const cid of formation.centreIds) {
      assert.ok(centreIds.has(cid), `Centre inconnu ${cid} pour ${formation.slug}`);
    }
  }
});

// 5. Séparation brouillons / publiés et présence d'audit immuable initial
test('Le store de démonstration sépare brouillons, publiés et audit logs', () => {
  const store = createInitialDemoStore();
  assert.equal(store.carousel.intervalSeconds, 15);
  const hasDraft = store.announcements.some((a) => a.status === 'brouillon');
  const hasPublished = store.announcements.some((a) => a.status === 'publie');
  assert.equal(hasDraft, true);
  assert.equal(hasPublished, true);
  assert.ok(store.auditLogs.length >= 4);
  assert.ok(store.analyticsEvents.length > 100);
});

// 6. Vérification du filtrage catalogue (recherche + catégorie + centre)
test('Filtrage du catalogue par recherche, catégorie et centre', () => {
  const autoEcole = DEMO_FORMATIONS.filter((f) => f.category === 'Auto-école');
  assert.equal(autoEcole.length, 2);
  const portoNovo = DEMO_FORMATIONS.filter((f) => f.centreIds.includes('centre-porto-novo'));
  assert.ok(portoNovo.length >= 3);
  const delegue = DEMO_FORMATIONS.filter((f) =>
    f.title.toLowerCase().includes('délégué'),
  );
  assert.equal(delegue.length, 1);
});

console.log(`\nTous les tests de non-régression ont réussi (${passed}/${passed}).`);
