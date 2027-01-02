// Testes da escolha de jornadas do rodar.sh, com um maestro simulado. node --test scripts/rodar.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('./rodar.sh', import.meta.url));
const MODULE = '02-alimentacao';

function run(journeys, module = MODULE, linkApp = 'com.myfamilypal.app.dev') {
  const dir = mkdtempSync(join(tmpdir(), 'mfp-rodar-'));
  const maestro = join(dir, 'maestro');
  writeFileSync(maestro, '#!/bin/sh\necho "MAESTRO $*"\n');
  chmodSync(maestro, 0o755);
  const adb = join(dir, 'adb');
  writeFileSync(adb, `#!/bin/sh\necho '    ${linkApp}/com.myfamilypal.app.MainActivity'\n`);
  chmodSync(adb, 0o755);
  const env = { ...process.env, MFP_ADB: adb, PATH: `${dir}:${process.env.PATH}`, MFP_E2E_TEST_KEY: 'test-only', MFP_JORNADAS: journeys };
  const r = spawnSync('sh', [SCRIPT, 'and', module, join(dir, 'out')], { encoding: 'utf8', env });
  return { ...r, flows: (r.stdout.match(/MAESTRO .* test (.*?) --config/) ?? [])[1] };
}

test('runs the folder of the module when no journey is asked', () => {
  assert.equal(run('').flows, `flows/${MODULE}`);
});

test('runs only the journeys asked', () => {
  assert.equal(
    run('02-receitas-da-familia,03-diario-alimentar').flows,
    `flows/${MODULE}/02-receitas-da-familia.yaml flows/${MODULE}/03-diario-alimentar.yaml`,
  );
});

test('stops before the device when a journey does not exist', () => {
  const r = run('02-receitas-da-familia,99-nada');
  assert.equal(r.status, 2);
  assert.equal(r.flows, undefined);
  assert.match(r.stderr, /99-nada não existe/);
});

test('stops when the journey belongs to the other platform', () => {
  const r = run('07-executar-o-treino-ios', '03-saude-e-exercicios');
  assert.equal(r.status, 2);
  assert.match(r.stderr, /não roda em and/);
});

test('stops when the invite link opens in the mock app, also for a journey that opens it through a subflow', () => {
  const r = run('55-treinos-entre-adultos', '03-saude-e-exercicios', 'com.myfamilypal.app.mock');
  assert.equal(r.status, 2);
  assert.equal(r.flows, undefined);
  assert.match(r.stderr, /não abre só no app dev/);
});

test('does not ask for the invite link when the journey never opens it', () => {
  assert.equal(
    run('02-receitas-da-familia', MODULE, 'com.myfamilypal.app.mock').flows,
    `flows/${MODULE}/02-receitas-da-familia.yaml`,
  );
});
