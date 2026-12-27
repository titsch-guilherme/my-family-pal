// The devices that a full round accepts beside another Maestro (DEC-2381). node --test scripts/rodada-completa.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('./rodada-completa.sh', import.meta.url));

/** Runs the script in a fake worktree where `running` is what `pgrep` prints; `git fetch` stops it with 9 past the guard. */
function round(running, device) {
  const root = mkdtempSync(join(tmpdir(), 'mfp-rodada-'));
  const scripts = join(root, 'codigo/e2e-mobile/scripts');
  const bin = join(root, 'bin');
  mkdirSync(scripts, { recursive: true });
  mkdirSync(bin);
  copyFileSync(SCRIPT, join(scripts, 'rodada-completa.sh'));
  writeFileSync(join(root, '.git'), 'gitdir: elsewhere\n');
  writeFileSync(join(root, 'running'), running);
  for (const [name, body] of [['git', '[ "$1" = fetch ] && exit 9\nexit 0'], ['pgrep', `cat '${root}/running'\n[ -s '${root}/running' ]`]]) {
    writeFileSync(join(bin, name), `#!/bin/sh\n${body}\n`);
    chmodSync(join(bin, name), 0o755);
  }
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, MFP_ANDROID_DEVICE: device ?? '' };
  return spawnSync('sh', [join(scripts, 'rodada-completa.sh'), 'and'], { encoding: 'utf8', env });
}
const maestro = (device) => `812 java -cp x maestro.cli.AppKt --platform ios${device ? ` --device ${device}` : ''} test flows/01\n`;

test('goes on alone, or beside a Maestro on another device', () => {
  assert.equal(round('').status, 9);
  assert.equal(round(maestro('CE84-1'), 'emulator-5554').status, 9);
  assert.equal(round(maestro('emulator-55541'), 'emulator-5554').status, 9);
});

test('stops when the device is taken or unknown', () => {
  for (const [running, device, message] of [
    [maestro('emulator-5554'), 'emulator-5554', /já está com outro Maestro/],
    [maestro('CE84-1'), undefined, /diga o aparelho/],
    [maestro('CE84-1') + maestro(), 'emulator-5554', /sem --device/],
  ]) {
    const r = round(running, device);
    assert.equal(r.status, 2);
    assert.match(r.stderr, message);
  }
});
