// Testes do pré-voo do link de convite, com um adb simulado. node --test scripts/link-do-convite.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('./link-do-convite.sh', import.meta.url));

function run(apps, status = 0) {
  const dir = mkdtempSync(join(tmpdir(), 'mfp-link-'));
  const adb = join(dir, 'adb');
  const out = [`${apps.length} activities found:`, ...apps.flatMap((app, i) => [`  Activity #${i}:`, '    priority=0 isDefault=true', `    ${app}/com.myfamilypal.app.MainActivity`])];
  writeFileSync(join(dir, 'out'), `${out.join('\n')}\n`);
  writeFileSync(adb, `#!/bin/sh\ncat "${join(dir, 'out')}"\nexit ${status}\n`);
  chmodSync(adb, 0o755);
  return spawnSync('sh', [SCRIPT, 'emulator-5554'], { encoding: 'utf8', env: { ...process.env, MFP_ADB: adb } });
}

test('passes when only the dev app opens the link', () => {
  assert.equal(run(['com.myfamilypal.app.dev']).status, 0);
});

test('stops when the mock app holds the link and says how to give it back', () => {
  const r = run(['com.myfamilypal.app.mock']);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Hoje abre em: com\.myfamilypal\.app\.mock\./);
  assert.match(r.stderr, /set-app-links-user-selection --user 0 --package com\.myfamilypal\.app\.dev true dev\.my-family-pal\.com/);
});

test('stops when two apps answer, because the system would ask which one', () => {
  assert.match(run(['com.myfamilypal.app.mock', 'com.myfamilypal.app.dev']).stderr, /app\.dev com\.myfamilypal\.app\.mock/);
});

test('stops when the link opens outside the app', () => {
  assert.match(run([]).stderr, /nenhum app/);
});

test('stops when the device cannot be read', () => {
  assert.equal(run(['com.myfamilypal.app.dev'], 1).status, 2);
});
