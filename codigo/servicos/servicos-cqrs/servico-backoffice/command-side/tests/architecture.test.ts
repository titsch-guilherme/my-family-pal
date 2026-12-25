import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = new URL('../src/', import.meta.url).pathname;

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? files(full) : full.endsWith('.ts') ? [full] : [];
  });

/** Imported/re-exported specifiers; `type:` prefixes type-only imports. */
const imports = (file: string): string[] =>
  [...readFileSync(file, 'utf8').matchAll(/^\s*(?:import|export)\s+(type\s+)?[^;]*?from\s+'([^']+)'/gm)].map(
    (m) => `${m[1] ? 'type:' : ''}${m[2]}`,
  );

const FORBIDDEN_IN_CORE = [/^fastify/, /^@fastify\//, /^@aws-sdk\//, /(^|\/)adapters\//, /(^|\/)main\//, /^@mfp\/admin-kit\/(aws|local)$/];

describe('dependency rules (hexagonal)', () => {
  for (const layer of ['domain', 'application', 'ports']) {
    it(`${layer}/ does not import framework, AWS SDK, adapters or main`, () => {
      for (const file of files(join(SRC, layer))) {
        for (const spec of imports(file)) {
          const bare = spec.replace(/^type:/, '');
          expect(
            FORBIDDEN_IN_CORE.some((r) => r.test(bare)),
            `${file} importa ${spec}`,
          ).toBe(false);
          // The index of each kit pulls in Fastify: only types from it; values come from the pure subpaths (errors/authz/core).
          if (['@mfp/service-kit', '@mfp/admin-kit'].includes(bare)) expect(spec.startsWith('type:'), `${file}: value import from the kit`).toBe(true);
        }
      }
    });
  }

  it('domain/ only depends on itself and on the pure subpaths of the kits', () => {
    for (const file of files(join(SRC, 'domain'))) {
      for (const spec of imports(file)) {
        expect(spec.startsWith('.') || ['@mfp/service-kit/errors', '@mfp/admin-kit/core'].includes(spec.replace(/^type:/, '')), `${file} importa ${spec}`).toBe(true);
      }
    }
  });

  it('only adapters/outbound/cognito, dynamodb and s3 import the AWS SDK', () => {
    for (const file of files(SRC)) {
      const usesSdk = imports(file).some((s) => s.includes('@aws-sdk/'));
      expect(usesSdk, file).toBe(['cognito', 'dynamodb', 's3'].some((dir) => file.includes(`adapters/outbound/${dir}/`)));
    }
  });
});
