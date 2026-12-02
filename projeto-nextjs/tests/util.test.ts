import test from 'node:test';
import assert from 'node:assert/strict';
import { slugify, progressPct, rateLimit } from '../src/lib/util.ts';
test('slugify remove acentos e símbolos', () => { assert.equal(slugify('Pêssach & Chanucá!'), 'pessach-chanuca'); assert.equal(slugify('  Loja da Sará  '), 'loja-da-sara'); });
test('progressPct limita em 100 e evita divisão por zero', () => { assert.equal(progressPct(125000, 500000), 25); assert.equal(progressPct(900, 100), 100); assert.equal(progressPct(5, 0), 100); assert.equal(progressPct(0, 0), 0); });
test('rateLimit bloqueia após o máximo e libera depois da janela', () => {
  const s = new Map<string, number[]>();
  assert.ok(rateLimit(s, 'a', 2, 1000, 0)); assert.ok(rateLimit(s, 'a', 2, 1000, 10)); assert.ok(!rateLimit(s, 'a', 2, 1000, 20));
  assert.ok(rateLimit(s, 'a', 2, 1000, 1500)); assert.ok(rateLimit(s, 'b', 2, 1000, 20));
});
import { normalizePhone, isValidPhone, maskPhone } from '../src/lib/util.ts';
test('telefone: normaliza, valida e mascara', () => {
  assert.equal(normalizePhone('+55 (84) 99999-9999'), '5584999999999'); assert.ok(isValidPhone('5584999999999'));
  assert.ok(!isValidPhone('84999999999')); assert.ok(!isValidPhone('55849999')); assert.equal(maskPhone('5584999999999'), '5584••••99');
});
import { sanitize, themeCss, DEFAULT } from '../src/lib/theme.ts';
test('tema: sanitiza cores, fontes e limites (sem injeção de CSS)', () => {
  const t = sanitize({ g: { gold: 'red;}body{display:none', fontTitle: 'Comic', base: 999, radius: -5, shadow: 9 }, hero: 50, btn: 'x', sections: [{ id: 'lojinha', on: false }, { id: 'xss' }] });
  assert.equal(t.g.gold, DEFAULT.g.gold); assert.equal(t.g.fontTitle, 'cormorant'); assert.equal(t.g.base, 19); assert.equal(t.g.radius, 0); assert.equal(t.g.shadow, 3);
  assert.equal(t.hero, 200); assert.equal(t.btn, 'pill'); assert.equal(t.sections.length, 7); assert.equal(t.sections[0].id, 'lojinha'); assert.equal(t.sections[0].on, false);
  assert.ok(!themeCss(t).includes('display:none'));
});
test('tema: página com ajuste próprio gera regra própria', () => {
  const t = sanitize({ pages: { brotos: { gold: '#112233' } } }); assert.deepEqual(t.pages.brotos, { gold: '#112233' }); assert.ok(themeCss(t).includes('body[data-page="brotos"]'));
});
