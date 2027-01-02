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

const FORBIDDEN_IN_CORE = [/^fastify/, /^@fastify\//, /^@aws-sdk\//, /(^|\/)adapters\//, /(^|\/)main\//];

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
          // The kit index pulls in Fastify: only types from it; values come from the pure subpaths (errors/authz).
          if (bare === '@mfp/service-kit') expect(spec.startsWith('type:'), `${file}: value import from the kit`).toBe(true);
        }
      }
    });
  }

  it('domain/ only depends on itself and on @mfp/service-kit/errors', () => {
    for (const file of files(join(SRC, 'domain'))) {
      for (const spec of imports(file)) {
        const bare = spec.replace(/^type:/, '');
        expect(bare.startsWith('.') || bare === '@mfp/service-kit/errors', `${file} importa ${spec}`).toBe(true);
      }
    }
  });

  it('only the DynamoDB, Cognito, KMS, Secrets Manager and SES output adapters import the AWS SDK', () => {
    for (const file of files(SRC)) {
      const usesSdk = imports(file).some((s) => s.includes('@aws-sdk/'));
      const sdkAdapter = ['dynamodb', 'cognito', 'kms', 'secrets', 'ses'].some((name) => file.includes(`adapters/outbound/${name}/`));
      expect(usesSdk, file).toBe(sdkAdapter);
    }
  });

  it('the Lambda entry prepares the routes in the init, and not in the first request (DIV-2930)', () => {
    const entry = readFileSync(new URL('../src/main/lambda.ts', import.meta.url), 'utf8');
    expect(entry).toMatch(/awsLambdaFastify\(app, LAMBDA_OPTIONS\);[\s\S]*\nawait app\.ready\(\);/);
  });
});
