// The phone runner, with simulated adb and maestro. node --test scripts/telefone-android.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('./telefone-android.sh', import.meta.url));

/** `dump` is what `dumpsys autofill` prints; `maestro` runs for `seconds` and leaves with `code`. */
function phone({ dump = '', driver = 'package:dev.mobile.maestro', state = 'device', seconds = 0, code = 0 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'mfp-phone-'));
  const keys = join(dir, 'keys');
  const scripts = {
    adb: `case "$*" in *get-state*) echo ${state} ;; *"pm list"*) echo "${driver}" ;; *autofill*) echo "${dump}" ;; *keyevent*) echo back >> '${keys}' ;; esac`,
    maestro: `echo "MAESTRO $*"\necho "DEVICE $MFP_ANDROID_DEVICE"\nsleep ${seconds}\nexit ${code}`,
  };
  for (const [name, body] of Object.entries(scripts)) {
    writeFileSync(join(dir, name), `#!/bin/sh\n${body}\n`);
    chmodSync(join(dir, name), 0o755);
  }
  const env = { ...process.env, PATH: `${dir}:${process.env.PATH}`, ADB: join(dir, 'adb') };
  const r = spawnSync('sh', [SCRIPT, 'S1', 'maestro', '--platform', 'android', 'test', 'a b.yaml', '--config', 'c.yaml'], { encoding: 'utf8', env });
  return { ...r, backs: existsSync(keys) ? readFileSync(keys, 'utf8').trim().split('\n').length : 0 };
}

test('keeps the driver, names the device and returns the exit code of the run', () => {
  const r = phone({ code: 3 });
  assert.match(r.stdout, /MAESTRO --platform android test --no-reinstall-driver a b\.yaml --config c\.yaml\nDEVICE S1/);
  assert.equal(r.status, 3);
  assert.equal(r.backs, 0);
});

test('closes the save password window once while it stays open', () => {
  assert.equal(phone({ dump: 'showsSaveUi: true', seconds: 5 }).backs, 1);
});

test('stops without the phone or the driver', () => {
  assert.equal(phone({ state: 'offline' }).status, 2);
  assert.match(phone({ driver: '' }).stderr, /driver do Maestro não está/);
});
