// The versions the public legal pages show, with a simulated `http` of Maestro. node --test scripts/versoes-legais.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const SOURCE = readFileSync(new URL('./versoes-legais.js', import.meta.url), 'utf8');

function run(pages, env = {}) {
  const context = {
    http: { get: (url) => pages[url.split('/').at(-2)] ?? { status: 404, body: '' } },
    output: {},
    ...env,
  };
  vm.runInNewContext(SOURCE, context);
  return { ...context.output.versoes };
}
const page = (version) => ({ status: 200, body: `<p>Versão ${version} (provisória). Vigente desde 8 de dezembro de 2026.</p>` });

test('reads the version of each page', () => {
  assert.deepEqual(run({ terms: page('0.1'), privacy: page('1.2') }), { termos: '0.1', politica: '1.2' });
});

test('fails when a page is missing or shows no version, and never runs against prod', () => {
  assert.throws(() => run({ terms: page('0.1') }), /privacy respondeu 404/);
  assert.throws(() => run({ terms: { status: 200, body: '<p>Termos</p>' }, privacy: page('0.1') }), /terms não mostra a versão/);
  assert.throws(() => run({}, { MFP_E2E_BASE_URL: 'https://my-family-pal.com' }), /prod/);
});
