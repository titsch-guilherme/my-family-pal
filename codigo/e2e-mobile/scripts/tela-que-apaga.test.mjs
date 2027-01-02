// Testes do preparo da tela, com um adb simulado. node --test scripts/tela-que-apaga.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('./tela-que-apaga.mjs', import.meta.url));

function run(args, { timeout = '60000' } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'mfp-tela-'));
  const calls = join(dir, 'calls');
  const adb = join(dir, 'adb');
  writeFileSync(calls, '');
  writeFileSync(adb, `#!/bin/sh\necho "$*" >> '${calls}'\ncase "$*" in *"get system"*) echo ${timeout} ;; *"get global"*) echo 7 ;; esac\n`);
  chmodSync(adb, 0o755);
  const ran = spawnSync('node', [SCRIPT, ...args.map((a) => a.replace('CALLS', calls))], { encoding: 'utf8', env: { ...process.env, MFP_ADB: adb } });
  return { status: ran.status, calls: readFileSync(calls, 'utf8').trim().split('\n').map((l) => l.replace('-s emulator-5554 shell ', '')) };
}

test('the command runs with the screen ready to turn off, and the settings of the device come back', () => {
  const { status, calls } = run(['emulator-5554', '--', 'sh', '-c', 'echo COMMAND >> "CALLS"']);
  assert.equal(status, 0);
  assert.deepEqual(calls.slice(2), [
    'settings put system screen_off_timeout 30000',
    'settings put global stay_on_while_plugged_in 0',
    'COMMAND',
    'settings put system screen_off_timeout 60000',
    'settings put global stay_on_while_plugged_in 7',
    'input keyevent KEYCODE_WAKEUP',
    'wm dismiss-keyguard',
  ]);
});

test('a journey that fails fails here too, with the settings given back', () => {
  const { status, calls } = run(['emulator-5554', '--', 'sh', '-c', 'exit 3']);
  assert.equal(status, 3);
  assert.ok(calls.includes('settings put system screen_off_timeout 60000'));
});

test('a setting the device did not have is removed again', () => {
  assert.ok(run(['emulator-5554', '--', 'true'], { timeout: 'null' }).calls.includes('settings delete system screen_off_timeout'));
});

test('without a device or a command nothing is changed', () => {
  const { status, calls } = run(['emulator-5554', 'sh']);
  assert.equal(status, 2);
  assert.deepEqual(calls, ['']);
});
