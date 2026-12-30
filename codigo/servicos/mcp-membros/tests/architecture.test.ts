import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = new URL('../src/', import.meta.url).pathname;

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? files(full) : full.endsWith('.ts') ? [full] : [];
  });

/** Imported/re-exported specifiers, dynamic imports included; `type:` prefixes type-only imports. */
const imports = (file: string): string[] => {
  const source = readFileSync(file, 'utf8');
  return [
    ...[...source.matchAll(/^\s*(?:import|export)\s+(type\s+)?[^;]*?from\s+'([^']+)'/gm)].map((m) => `${m[1] ? 'type:' : ''}${m[2]}`),
    ...[...source.matchAll(/import\('([^']+)'\)/g)].map((m) => m[1] as string),
  ];
};

const FORBIDDEN_IN_CORE = [/^fastify/, /^@fastify\//, /^@aws-sdk\//, /^aws-jwt-verify/, /^@modelcontextprotocol\//, /(^|\/)adapters\//, /(^|\/)main\//];

describe('dependency rules (hexagonal, ADR-0033)', () => {
  for (const layer of ['domain', 'application', 'ports']) {
    it(`${layer}/ does not import framework, AWS SDK, adapters or main`, () => {
      for (const file of files(join(SRC, layer))) {
        for (const spec of imports(file)) {
          const bare = spec.replace(/^type:/, '');
          expect(FORBIDDEN_IN_CORE.some((r) => r.test(bare)), `${file} imports ${spec}`).toBe(false);
          // The kit index pulls in Fastify: only types from it; values come from the pure subpath.
          if (bare === '@mfp/service-kit') expect(spec.startsWith('type:'), `${file}: value import from the kit`).toBe(true);
        }
      }
    });
  }

  it('domain/ only depends on itself', () => {
    for (const file of files(join(SRC, 'domain'))) {
      for (const spec of imports(file)) expect(/^(type:)?\.\//.test(spec), `${file} imports ${spec}`).toBe(true);
    }
  });

  it('adapters do not import main, and inbound does not import outbound', () => {
    for (const file of files(join(SRC, 'adapters'))) {
      for (const spec of imports(file)) {
        expect(/\/main\//.test(spec), `${file} imports ${spec}`).toBe(false);
        if (file.includes('/inbound/')) expect(/outbound/.test(spec), `${file} imports ${spec}`).toBe(false);
      }
    }
  });

  it('only the store, the questions to other services, the record and the clients of the login have the AWS SDK: the data of the family comes from the services (ADR-0084)', () => {
    for (const file of files(SRC).filter((each) => !/\/outbound\/(dynamodb|eventbridge|functions)\/|\/cognito-(ai-clients|client-registry)\.ts$/.test(each))) expect(imports(file).some((s) => s.includes('@aws-sdk/')), file).toBe(false);
  });

  it('takes from the assistant only its tools, and nothing from a CQRS service (invariant 4)', () => {
    const manifest = JSON.parse(readFileSync(join(SRC, '../package.json'), 'utf8')) as { dependencies: Record<string, string> };
    const own = Object.keys(manifest.dependencies).filter((name) => name.startsWith('@mfp/'));
    expect(own.toSorted()).toEqual(['@mfp/api-agente', '@mfp/contracts', '@mfp/service-kit']);
    for (const file of files(SRC)) for (const spec of imports(file)) expect(/servicos-cqrs|mcp-backoffice|api-agente(?!\/tools$)/.test(spec), `${file} imports ${spec}`).toBe(false);
  });

  it('keeps the memory store out of everything but the local composition (ADR-0067)', () => {
    for (const file of files(SRC).filter((each) => !/\/main\/(local|server)\.ts$/.test(each))) for (const spec of imports(file)) expect(/\/memory\/|\/local\.ts$/.test(spec), `${file} imports ${spec}`).toBe(false);
  });
});
