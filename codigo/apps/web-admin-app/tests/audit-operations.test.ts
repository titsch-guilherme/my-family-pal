import { readdirSync } from 'node:fs';
import { basename } from 'node:path';
import { expect, it } from 'vitest';
import { EN_US, PT_BR } from '../src/modules/audit/adapters/inbound/ui/texts.generated.ts';

const CONTRACTS = new URL('../../../contratos/', import.meta.url);

it('[RF-BKO-AUDIT-002] C01 every operation of the management API has a name in the trail, not the one of its contract', () => {
  const operations = readdirSync(CONTRACTS, { recursive: true, encoding: 'utf8' })
    .filter((path) => /\/admin\/(commands|queries)\/Admin[A-Za-z]+\.v1\.json$/.test(path) && !path.includes('node_modules'))
    .map((path) => basename(path, '.v1.json').replace(/^Admin/, 'op'));
  expect(operations.length).toBeGreaterThan(80);
  for (const texts of [PT_BR, EN_US]) expect(operations.filter((name) => !(name in texts.opsAudit))).toEqual([]);
});
