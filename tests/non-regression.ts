import assert from 'node:assert/strict';
import { buildWhatsappHref, clampCarouselInterval, isValidEmail, isValidHttpUrl, isValidPhone, sanitizeExternalUrl, sanitizePlainText } from '../src/utils/validation.ts';

let passed = 0;
function check(name: string, fn: () => void) { fn(); passed += 1; console.log('OK  ' + name); }

check('Les URL HTTP et HTTPS sont acceptées et les schémas dangereux rejetés', () => {
  assert.equal(isValidHttpUrl('https://example.org/formulaire'), true);
  assert.equal(isValidHttpUrl('http://localhost:3000'), true);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpUrl('data:text/html,unsafe'), false);
  assert.equal(sanitizeExternalUrl('javascript:void(0)'), null);
});

check('Les e-mails et numéros de téléphone sont validés', () => {
  assert.equal(isValidEmail('contact@example.org'), true);
  assert.equal(isValidEmail('adresse-invalide'), false);
  assert.equal(isValidPhone('+229 01 66 20 17 27'), true);
  assert.equal(isValidPhone('1234'), false);
});

check('Les liens WhatsApp sont construits correctement', () => {
  assert.equal(buildWhatsappHref('+229 01 66 20 17 27', 'Bonjour'), 'https://wa.me/2290166201727?text=Bonjour');
  assert.equal(buildWhatsappHref('---'), '');
});

check('La durée du carrousel respecte les limites applicatives', () => {
  assert.equal(clampCarouselInterval(0), 1);
  assert.equal(clampCarouselInterval(3), 3);
  assert.equal(clampCarouselInterval(8), 5);
  assert.equal(clampCarouselInterval(Number.NaN), 3);
});

check('Le texte brut est nettoyé et limité', () => {
  assert.equal(sanitizePlainText('<b>Bonjour</b>'), 'bBonjour/b');
  assert.equal(sanitizePlainText('  CPFPA  '), 'CPFPA');
});

console.log('\nVérifications réussies : ' + passed + '/' + passed + '.');