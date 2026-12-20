#!/usr/bin/env node
// Generates src/domain/exercises-catalog.generated.ts from the base exercise catalog (ART-EXERCICIOS,
// 01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json): the base exercises and the
// names of muscle groups, equipment and log types in en-US and pt-BR. The module cannot import the artifact directly
// (rule R1 of tooling/check-architecture.ts), so it carries this generated copy; tests/exercise-catalog.test.ts fails
// when the copy is stale. Run: `node scripts/generate-exercise-catalog.mjs` (from the module folder).

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname;
export const SOURCE = path.resolve(here, '../../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json');
export const TARGET = path.resolve(here, '../src/domain/exercises-catalog.generated.ts');

export function render(catalog) {
  const data = {
    version: catalog.version,
    muscleGroups: catalog.muscleGroups,
    equipment: catalog.equipment,
    logTypes: catalog.logTypes,
    exercises: catalog.exercises,
  };
  return [
    '// GERADO por codigo/apps/web-app/modules/workouts/scripts/generate-exercise-catalog.mjs a partir de',
    '// 01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json (ART-EXERCICIOS). Não edite à mão.',
    '',
    "import type { ExerciseCatalog } from './exercises.ts';",
    '',
    '// Parsed at load: with 1.414 exercises the literal is too large for the type checker (TS2590). The artifact schema',
    '// and tests/exercise-catalog.test.ts keep it in shape.',
    `export const EXERCISE_CATALOG: ExerciseCatalog = JSON.parse(${JSON.stringify(JSON.stringify(data))}) as ExerciseCatalog;`,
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
