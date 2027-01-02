import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fotoGrande } from './foto-grande.mjs';

test('keeps the picture as it is and goes over the 10 MB the app accepts', () => {
  const jpeg = readFileSync(new URL('../media/prato.jpg', import.meta.url));
  const foto = fotoGrande(jpeg);
  assert.ok(foto.length > 10 * 1024 * 1024);
  assert.ok(foto.subarray(0, jpeg.length).equals(jpeg));
});
