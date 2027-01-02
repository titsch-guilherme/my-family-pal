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

const FORBIDDEN_IN_CORE = [/^fastify/, /^@fastify\//, /^@aws-sdk\//, /(^|\/)adapters\//, /(^|\/)main\//];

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
          // O índice do kit puxa Fastify: só tipos nele; valores vêm dos subpaths puros (errors/authz).
          if (bare === '@mfp/service-kit') expect(spec.startsWith('type:'), `${file}: import de valor do kit`).toBe(true);
        }
      }
    });
  }

  it('domain/ só depende de si mesmo e de @mfp/service-kit/errors', () => {
    for (const file of files(join(SRC, 'domain'))) {
      for (const spec of imports(file)) {
        const bare = spec.replace(/^type:/, '');
        expect(bare.startsWith('.') || bare === '@mfp/service-kit/errors', `${file} importa ${spec}`).toBe(true);
      }
    }
  });

  it('only domain/local-date.ts turns an instant into a calendar date or clock (DEC-120, B3/B4)', () => {
    const forbidden = [
      /getUTCDay\s*\(/,
      /getUTCHours\s*\(/,
      /toISOString\(\)\.slice\(\s*0\s*,\s*10\s*\)/,
      /toISOString\(\)\.slice\(\s*11/,
      /(At|now)\.slice\(\s*0\s*,\s*10\s*\)/,
    ];
    for (const file of files(SRC)) {
      if (file.endsWith(join('domain', 'local-date.ts'))) continue;
      const source = readFileSync(file, 'utf8');
      for (const pattern of forbidden) expect(pattern.test(source), `${file} uses ${pattern} (use domain/local-date.ts)`).toBe(false);
    }
  });

  it('só adapters/outbound/dynamodb importa o AWS SDK', () => {
    for (const file of files(SRC)) {
      const usesSdk = imports(file).some((s) => s.includes('@aws-sdk/'));
      expect(usesSdk, file).toBe(file.includes('adapters/outbound/dynamodb/'));
    }
  });

  it('the Lambda entry prepares the routes in the init, and not in the first request (DIV-2930)', () => {
    const entry = readFileSync(new URL('../src/main/lambda.ts', import.meta.url), 'utf8');
    expect(entry).toMatch(/awsLambdaFastify\(app, LAMBDA_OPTIONS\);[\s\S]*\nawait app\.ready\(\);/);
  });
});
