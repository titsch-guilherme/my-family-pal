// Testes do preparo da foto grande. node --test scripts/foto-grande.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { fotoGrande } from './foto-grande.mjs';

const SCRIPT = fileURLToPath(new URL('./foto-grande.mjs', import.meta.url));
const FOTO = fileURLToPath(new URL('../media/gerado/foto-grande.jpg', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });

test('keeps the picture as it is and goes over the 10 MB the app accepts', () => {
  const jpeg = readFileSync(new URL('../media/prato.jpg', import.meta.url));
  const foto = fotoGrande(jpeg);
  assert.ok(foto.length > 10 * 1024 * 1024);
  assert.ok(foto.subarray(0, jpeg.length).equals(jpeg));
});

test('the command finds the picture and the device, and the picture goes away with its exit code kept', () => {
  const command = `console.log(require('node:fs').statSync(${JSON.stringify(FOTO)}).size > 10485760, process.env.MFP_ANDROID_DEVICE); process.exit(3)`;
  const ran = run('emulator-1', '--', process.execPath, '-e', command);
  assert.equal(ran.stdout.trim(), 'true emulator-1');
  assert.equal(ran.status, 3);
  assert.equal(existsSync(FOTO), false);
});

test('without a command it says how to use it', () => {
  const ran = run('emulator-1');
  assert.equal(ran.status, 2);
  assert.match(ran.stderr, /Uso: node scripts\/foto-grande\.mjs/);
});
