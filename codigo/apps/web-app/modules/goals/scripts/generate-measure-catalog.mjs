#!/usr/bin/env node
// Generates src/domain/measure-catalog.generated.ts from the body measures catalog (ART-MEDIDAS,
// 01-requisitos-funcionais/_artefatos/catalogo-de-medidas/catalogo-de-medidas.json), the single source of the
// measures, their names and "how to measure" texts. The module cannot import the artifact directly (rule R1 of
// tooling/check-architecture.ts), so it carries this generated copy; tests/measure-catalog.test.ts fails when the
// copy is stale. Run: `node scripts/generate-measure-catalog.mjs` (from the module folder).

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname;
export const SOURCE = path.resolve(here, '../../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-medidas/catalogo-de-medidas.json');
export const TARGET = path.resolve(here, '../src/domain/measure-catalog.generated.ts');

export function render(catalog) {
  const data = {
    version: catalog.version,
    groups: catalog.groups,
    units: catalog.units,
    measures: catalog.measures,
    protocols: catalog.protocols,
  };
  return [
    '// GERADO por codigo/apps/web-app/modules/goals/scripts/generate-measure-catalog.mjs a partir de',
    '// 01-requisitos-funcionais/_artefatos/catalogo-de-medidas/catalogo-de-medidas.json (ART-MEDIDAS). Não edite à mão.',
    '',
    "import type { MeasureCatalog } from './measures.ts';",
    '',
    `export const MEASURE_CATALOG: MeasureCatalog = ${JSON.stringify(data, null, 2)};`,
    '',
  ].join('\n');
}

/** Generated text expected from the catalog, and the one in the repository (the staleness test compares them). */
export function check() {
  return { expected: render(JSON.parse(readFileSync(SOURCE, 'utf8'))), actual: readFileSync(TARGET, 'utf8') };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  writeFileSync(TARGET, render(JSON.parse(readFileSync(SOURCE, 'utf8'))));
  console.log(`ok ${path.relative(process.cwd(), TARGET)}`);
}
