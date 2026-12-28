import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFINITIONS } from '../src/adapters/outbound/assistant/tool-definitions.ts';
import { placeOf } from '../src/domain/app-places.ts';

const CONTRACTS = new URL('../../../contratos/', import.meta.url);

/** Services whose tools the assistant already has. The tasks and the calendar come in with it. */
const SERVICES = ['family', 'health', 'nutrition'];

interface Contract {
  readonly title: string;
  readonly 'x-contract': { readonly status?: string };
  readonly 'x-assistant'?: { readonly exposed: boolean; readonly tool: string; readonly confirmation: string };
}

const contracts = SERVICES.flatMap((service) =>
  ['queries', 'commands'].flatMap((side) =>
    readdirSync(new URL(`${service}/${side}/`, CONTRACTS))
      .filter((file) => file.endsWith('.json'))
      .map((file) => JSON.parse(readFileSync(new URL(`${service}/${side}/${file}`, CONTRACTS), 'utf8')) as Contract),
  ),
);

describe('the same tools as the assistant (RNF-MCPMEM-MANUT-001)', () => {
  it('has one for each exposed contract, with its level: run `pnpm --filter @mfp/api-agente generate:tools` when this fails', () => {
    const exposed = contracts.flatMap(({ title, 'x-contract': { status }, 'x-assistant': tool }) =>
      tool?.exposed && status !== 'proposed' ? tool.tool.split(' | ').map((name) => `${name} ${title} ${tool.confirmation}`) : [],
    );
    expect(DEFINITIONS.map(({ name, operation, confirmation = 'none' }) => `${name} ${operation} ${confirmation}`).toSorted()).toEqual(exposed.toSorted());
  });

  it('knows the place in the app of each tool that is only there', () => {
    for (const { name } of DEFINITIONS.filter(({ confirmation }) => confirmation === 'reinforced')) expect(placeOf(name, 'https://my-family-pal.com')).toEqual({ url: 'https://my-family-pal.com/app/family', path: expect.stringContaining('Family >') });
  });
});
