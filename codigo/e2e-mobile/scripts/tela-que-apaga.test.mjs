// Testes do preparo da tela, com um adb simulado. node --test scripts/tela-que-apaga.test.mjs
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('./tela-que-apaga.mjs', import.meta.url));

function device({ timeout = '120000', refuses = 'nothing', density = 'Physical density: 420' } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'mfp-tela-'));
  const calls = join(dir, 'calls');
  const adb = join(dir, 'adb');
  writeFileSync(calls, '');
  writeFileSync(adb, `#!/bin/sh\necho "$*" >> '${calls}'\ncase "$*" in *"get system"*) echo ${timeout} ;; *"get global"*) echo 7 ;; *"wm density") printf '${density}\\n' ;; *"${refuses}"*) exit 1 ;; esac\n`);
  chmodSync(adb, 0o755);
  return { file: calls, env: { ...process.env, MFP_ADB: adb }, calls: () => readFileSync(calls, 'utf8').trim().split('\n').map((l) => l.replace('-s emulator-5554 shell ', '')) };
}

function run(args, options) {
  const { file, env, calls } = device(options);
  const ran = spawnSync('node', [SCRIPT, ...args.map((a) => a.replace('CALLS', file))], { encoding: 'utf8', env });
  return { status: ran.status, error: ran.stderr, calls: calls() };
}

test('the command runs with the screen ready to turn off, and the settings of the device come back', () => {
  const { status, calls } = run(['emulator-5554', '--', 'sh', '-c', 'echo COMMAND >> "CALLS"']);
  assert.equal(status, 0);
  assert.deepEqual(calls.slice(3), [
    'settings put system screen_off_timeout 60000',
    'settings put global stay_on_while_plugged_in 0',
    'wm density 400',
    'input keyevent KEYCODE_SLEEP',
    'input keyevent KEYCODE_WAKEUP',
    'wm dismiss-keyguard',
    'COMMAND',
    'settings put system screen_off_timeout 120000',
    'settings put global stay_on_while_plugged_in 7',
    'wm density reset',
    'input keyevent KEYCODE_WAKEUP',
    'wm dismiss-keyguard',
  ]);
});

test('a journey that fails fails here too, with the settings given back', () => {
  const { status, calls } = run(['emulator-5554', '--', 'sh', '-c', 'exit 3']);
  assert.equal(status, 3);
  assert.ok(calls.includes('settings put system screen_off_timeout 120000'));
});

test('a setting the device did not have is removed again', () => {
  assert.ok(run(['emulator-5554', '--', 'true'], { timeout: 'null' }).calls.includes('settings delete system screen_off_timeout'));
});

test('a density the device had been given comes back as it was', () => {
  assert.ok(run(['emulator-5554', '--', 'true'], { density: 'Physical density: 420\\nOverride density: 380' }).calls.includes('wm density 380'));
});

test('without a device or a command nothing is changed', () => {
  const { status, calls } = run(['emulator-5554', 'sh']);
  assert.equal(status, 2);
  assert.deepEqual(calls, ['']);
});

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  test(`${signal} stops the journey, and the settings still come back`, async () => {
    const { file, env, calls } = device();
    const ran = spawn('node', [SCRIPT, 'emulator-5554', '--', 'sh', '-c', `echo COMMAND >> '${file}'; exec sleep 30`], { env, detached: true, stdio: 'ignore' });
    const ended = new Promise((resolve) => ran.on('exit', resolve));
    while (!calls().includes('COMMAND')) await new Promise((resolve) => setTimeout(resolve, 50));
    // To the whole group, as a terminal does.
    process.kill(-ran.pid, signal);
    assert.equal(await ended, 1);
    assert.ok(calls().includes('settings put system screen_off_timeout 120000'));
    assert.ok(calls().includes('settings put global stay_on_while_plugged_in 7'));
  });
}

test('a setting that does not come back does not keep the other, and fails with what to do by hand', () => {
  const { status, error, calls } = run(['emulator-5554', '--', 'true'], { refuses: 'put system screen_off_timeout 120000' });
  assert.equal(status, 1);
  assert.ok(calls.includes('settings put global stay_on_while_plugged_in 7'));
  assert.match(error, /adb -s emulator-5554 shell settings put system screen_off_timeout 120000/);
});

test('the command uses the device whose settings changed', () => {
  assert.ok(run(['emulator-5554', '--', 'sh', '-c', 'echo "on $MFP_ANDROID_DEVICE" >> "CALLS"']).calls.includes('on emulator-5554'));
});
