import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = new URL('../src/', import.meta.url).pathname;

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? files(full) : full.endsWith('.ts') ? [full] : [];
  });

/** Especificadores importados/reexportados; `type:` prefixa imports só de tipo. */
const imports = (file: string): string[] =>
  [...readFileSync(file, 'utf8').matchAll(/^\s*(?:import|export)\s+(type\s+)?[^;]*?from\s+'([^']+)'/gm)].map(
    (m) => `${m[1] ? 'type:' : ''}${m[2]}`,
  );

/** Domain shared by both sides; its `dynamodb` and `memory` entries are adapters. */
const SHARED = '@mfp/servico-tarefas-e-calendario-shared';

const FORBIDDEN_IN_CORE = [/-shared\/(dynamodb|memory)/, /^fastify/, /^@fastify\//, /^@aws-sdk\//, /(^|\/)adapters\//, /(^|\/)main\//];

describe('regras de dependência (hexagonal)', () => {
  for (const layer of ['domain', 'application', 'ports']) {
    it(`${layer}/ não importa framework, AWS SDK, adapters nem main`, () => {
      for (const file of files(join(SRC, layer))) {
        for (const spec of imports(file)) {
          const bare = spec.replace(/^type:/, '');
          expect(
            FORBIDDEN_IN_CORE.some((r) => r.test(bare)),
            `${file} importa ${spec}`,
          ).toBe(false);
          // O índice do kit puxa Fastify: só tipos nele; valores vêm dos subpaths puros (errors/authz/crypto).
          if (bare === '@mfp/service-kit') expect(spec.startsWith('type:'), `${file}: import de valor do kit`).toBe(true);
        }
      }
    });
  }

  it('domain/ só depende de si mesmo, do domínio comum e de @mfp/service-kit/errors', () => {
    for (const file of files(join(SRC, 'domain'))) {
      for (const spec of imports(file)) {
        const bare = spec.replace(/^type:/, '');
        expect(bare.startsWith('.') || ['@mfp/service-kit/errors', SHARED].includes(bare), `${file} importa ${spec}`).toBe(true);
      }
    }
  });

  it('só adapters/outbound/dynamodb e sqs importam o AWS SDK', () => {
    for (const file of files(SRC)) {
      const usesSdk = imports(file).some((s) => s.includes('@aws-sdk/'));
      if (usesSdk) expect(file).toMatch(/adapters\/outbound\/(dynamodb|sqs)\//);
    }
  });
});
