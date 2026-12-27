// node --test scripts/check-black-box.test.mjs
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { LEGACY, check, entersForReal, grown, legacyOf } from './check-black-box.mjs';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rules = (text) => check(text).map((hit) => hit.rule);

test('flags the mock variant, launch arguments and simulated adapters; accepts a justified line', () => {
  assert.deepEqual(rules('    mfp.inicio: familiaNova'), ['launch argument mfp.* (simulated adapters)']);
  assert.deepEqual(rules('appId: com.myfamilypal.app.mock'), ['mock variant of the app']);
  assert.deepEqual(rules('appId: ${APP_ID}'), []);
  assert.deepEqual(rules('    mfp.persona: admin # black-box-ok: example in a comment'), []);
});

test('a flow is a journey only when it signs in with the test account', () => {
  assert.equal(entersForReal('- runFlow: ../../subflows/entrar-conta-de-teste.yaml'), true);
  assert.equal(entersForReal('- runFlow: ../../subflows/entrar-conta-de-teste-no-safari.yaml'), true);
  assert.equal(entersForReal('- runFlow: ../../subflows/abrir-inicio.yaml\n- assertVisible: "Atalhos"'), false);
  assert.equal(entersForReal('# subflows/entrar-conta-de-teste.yaml'), false);
});

test('the sign-in may be inside a subflow the flow calls', () => {
  const folder = join(HERE, 'flows', '03-saude-e-exercicios');
  assert.equal(entersForReal('- runFlow:\n    file: ../../subflows/conta-em-treinos.yaml', folder), true);
  assert.equal(entersForReal('- runFlow: ../../subflows/voltar.yaml', folder), false);
  assert.equal(entersForReal('# - runFlow: ../../subflows/conta-em-treinos.yaml', folder), false);
  assert.equal(entersForReal('- runFlow: ../../subflows/nao-existe.yaml', folder), false);
});

test('the debt list is file by file, every file exists and every flow outside it is a real journey', () => {
  for (const entry of LEGACY) {
    assert.match(entry, /\.yaml$/, `${entry}: a folder would let new flows in`);
    assert.ok(existsSync(join(HERE, entry)), `${entry}: gone, take it off the list`);
  }
  assert.equal(new Set(LEGACY).size, LEGACY.length);
  for (const folder of readdirSync(join(HERE, 'flows'))) {
    for (const name of readdirSync(join(HERE, 'flows', folder))) {
      const file = `flows/${folder}/${name}`;
      if (LEGACY.includes(file)) continue;
      assert.ok(entersForReal(readFileSync(join(HERE, file), 'utf8'), join(HERE, 'flows', folder)), `${file}: no real sign-in and not on the debt list`);
    }
  }
});

test('the debt list only shrinks against the base', () => {
  const base = legacyOf("export const LEGACY = [\n  'flows/a/um.yaml',\n  'flows/a/dois.yaml',\n];\n");
  assert.deepEqual(base, ['flows/a/um.yaml', 'flows/a/dois.yaml']);
  assert.deepEqual(grown(['flows/a/um.yaml'], base), []);
  assert.deepEqual(grown(['flows/a/um.yaml', 'flows/b/novo.yaml'], base), ['flows/b/novo.yaml']);
});
