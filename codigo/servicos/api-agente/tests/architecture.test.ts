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

const FORBIDDEN_IN_CORE = [/^fastify/, /^@fastify\//, /^@aws-sdk\//, /^@anthropic-ai\//, /^aws-jwt-verify/, /(^|\/)adapters\//, /(^|\/)main\//];

describe('dependency rules (hexagonal, RNF-AGENTE-MANUT-001)', () => {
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

  it('only the DynamoDB, model and S3 adapters import the AWS SDK', () => {
    for (const file of files(SRC)) {
      expect(imports(file).some((s) => /@aws-sdk\/|@anthropic-ai\//.test(s)), file).toBe(/adapters\/outbound\/(dynamodb|llm|s3)\//.test(file));
    }
  });

  it('declares and imports no CQRS service (invariant 4)', () => {
    const manifest = JSON.parse(readFileSync(join(SRC, '../package.json'), 'utf8')) as { dependencies: Record<string, string> };
    const own = Object.keys(manifest.dependencies).filter((name) => name.startsWith('@mfp/'));
    expect(own.toSorted()).toEqual(['@mfp/admin-kit', '@mfp/contracts', '@mfp/service-kit']);
    for (const file of files(SRC)) expect(imports(file).some((s) => s.includes('servicos-cqrs')), file).toBe(false);
  });
});
