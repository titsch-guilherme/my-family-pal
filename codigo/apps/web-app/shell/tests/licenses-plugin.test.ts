// Build-generated license list of the web-app (RF-IDF-SOBRE-004, RN-IDF-SOBRE-005, ADR-0066).
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { bundledAssets, collectLicenses, licenseTexts } from '../../tooling/licenses-plugin.mjs';

const root = mkdtempSync(path.join(tmpdir(), 'mfp-licenses-'));
const fakePackage = (name: string, manifest: Record<string, unknown>, licenseText?: string) => {
  const dir = path.join(root, 'node_modules', ...name.split('/'));
  mkdirSync(path.join(dir, 'lib'), { recursive: true });
  writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name, version: '1.0.0', ...manifest }));
  if (licenseText) writeFileSync(path.join(dir, 'LICENSE'), `${licenseText}\n`);
  return { resource: path.join(dir, 'lib', 'index.js') };
};
const uiAssets = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../pacotes/ui-web/src/licenses/bundled-assets.json');

describe('RF-IDF-SOBRE-004 Licenças de terceiros (lista gerada no build do web-app)', () => {
  it('[RF-IDF-SOBRE-004] C02 Fontes e ícones empacotados: DM Sans, Fraunces (OFL-1.1) and Lucide (ISC) with their texts', () => {
    const assets = bundledAssets(uiAssets);
    expect(assets.map(({ name, spdx }) => `${name} ${spdx}`)).toEqual(['DM Sans OFL-1.1', 'Fraunces OFL-1.1', 'Lucide ISC']);
    for (const asset of assets) expect(asset.text.length).toBeGreaterThan(100);
    expect(assets.find((a) => a.name === 'Fraunces')?.text).toMatch(/Fraunces Project Authors/);
  });

  it('[RF-IDF-SOBRE-004] C04 Lista fiel ao que foi instalado: every bundled package once, sorted, workspace code out', () => {
    const zeta = fakePackage('zeta', { license: 'MIT', homepage: 'https://zeta.example' }, 'MIT License\nCopyright (c) Zeta');
    const alpha = fakePackage('@scope/Alpha', { license: { type: 'Apache-2.0' }, repository: { url: 'git+https://example.com/alpha.git' } }, 'Apache License');
    const own = fakePackage('@mfp/ui', {});
    const concatenated = { rootModule: zeta, modules: [alpha, { resource: `${alpha.resource}?query` }] };
    const list = collectLicenses([concatenated, own, { resource: '/workspace/src/app.ts' }], {
      extra: [{ name: 'Lucide', version: '0.468.0', spdx: 'ISC', text: 'ISC License' }],
    });
    expect(list.map((p) => `${p.name}@${p.version} ${p.spdx}`)).toEqual(['@scope/Alpha@1.0.0 Apache-2.0', 'Lucide@0.468.0 ISC', 'zeta@1.0.0 MIT']);
    expect(list[0]?.website).toBe('https://example.com/alpha');
    expect(list[2]).toMatchObject({ text: 'MIT License\nCopyright (c) Zeta', website: 'https://zeta.example' });
  });

  it('[RF-IDF-SOBRE-004] C04 a bundled package without a license id or text fails the build', () => {
    const noId = fakePackage('no-id', {}, 'Some license');
    const noText = fakePackage('no-text', { license: 'MIT' });
    expect(() => collectLicenses([noId, noText])).toThrow(/no-id@1\.0\.0 \(no license id in package\.json\), no-text@1\.0\.0 \(no LICENSE file\)/);
    expect(collectLicenses([noText], { texts: { 'no-text': 'MIT License' } })[0]?.text).toBe('MIT License');
  });

  it('[RF-IDF-SOBRE-004] C04 the versioned texts cover the bundled packages whose tarball ships no LICENSE file', () => {
    const texts = licenseTexts();
    expect(Object.keys(texts).sort()).toEqual(['@aws-rum/web-core', '@aws-rum/web-slim', '@rrweb/record', 'aws-rum-web']);
    expect(texts['aws-rum-web']).toMatch(/Apache License\s+Version 2\.0/);
    expect(texts['@rrweb/record']).toMatch(/^MIT License/);
  });
});
