// Every JSON Schema of codigo/contratos compiles in Ajv 2020 in strict mode (code review cr01, BKO-017): the public
// contracts and the Admin* mirrors of the management API (ADR-0069). The services validate bodies with Ajv, so a
// schema that does not compile here would break a route at start-up. `x-*` are the documentation extensions of the
// contracts (ADR-0018), declared as keywords so strict mode accepts them and still refuses an unknown one. `required` inside if/then/not
// ("confirmationId only when...") and union types are valid patterns of the contracts, so those two strict checks stay off,
// as in Ajv's defaults.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SKIP = new Set(['node_modules', 'tests', 'src', '_ferramentas']);
const EXTENSIONS = ['x-contract', 'x-assistant', 'x-admin', 'x-mcp', 'x-result', 'x-preview-counts'];

const schemaFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return SKIP.has(entry.name) ? [] : schemaFiles(path);
    if (!entry.name.endsWith('.json') || dir === ROOT) return [];
    const json = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
    return typeof json.$schema === 'string' ? [path] : [];
  });

const files = schemaFiles(ROOT).sort();
const load = (file: string) => JSON.parse(readFileSync(file, 'utf8')) as { $schema: string; $id?: string; 'x-contract'?: { mirrorOf?: string } };

const newAjv = () => {
  const ajv = new Ajv2020({ strictSchema: true, strictNumbers: true, strictTuples: true, strictTypes: false, strictRequired: false, allErrors: true, multipleOfPrecision: 6, keywords: EXTENSIONS });
  (addFormats as unknown as (a: Ajv2020) => void)(ajv);
  return ajv;
};

describe('contract schemas', () => {
  it('finds the public contracts and the Admin* mirrors', () => {
    expect(files.length).toBeGreaterThan(200);
    expect(files.some((f) => f.includes('/admin/'))).toBe(true);
  });

  it.each(files.map((f) => [relative(ROOT, f), f]))('%s is draft 2020-12 and compiles (strict schema)', (_name, file) => {
    const schema = load(file);
    expect(schema.$schema).toBe('https://json-schema.org/draft/2020-12/schema');
    expect(() => newAjv().compile(schema)).not.toThrow();
  });
});
