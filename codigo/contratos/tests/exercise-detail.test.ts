// QRY-GetExercise against the real catalog (ART-EXERCICIOS): the service answers with the steps as they are in the
// artifact, so every exercise has to fit the limits of the contract, in both languages.
import { readFileSync } from 'node:fs';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

interface CatalogExercise {
  readonly id: string;
  readonly status: string;
  readonly name: Record<string, string>;
  readonly steps: Record<string, string[]>;
  readonly primaryMuscles: string[];
  readonly secondaryMuscles: string[];
  readonly equipment: string;
  readonly logType: string;
  readonly illustration: string | null;
}

const { exercises } = read('../../../01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json') as { exercises: CatalogExercise[] };
const schema = read('../health/queries/GetExercise.v1.json') as { properties: { result: object } };
const ajv = new Ajv2020({ allErrors: true, allowUnionTypes: true });
(addFormats as unknown as (a: Ajv2020) => void)(ajv);
const validate = ajv.compile(schema.properties.result);

describe('[RF-SAU-EXERCICIO-002] QRY-GetExercise', () => {
  it.each(['pt-BR', 'en-US'])('every exercise of the base catalog fits the contract in %s', (locale) => {
    const refused = exercises.flatMap((e) => {
      const result = {
        exerciseId: e.id,
        origin: 'base',
        name: e.name[locale],
        primaryMuscles: e.primaryMuscles,
        secondaryMuscles: e.secondaryMuscles,
        equipment: e.equipment,
        logType: e.logType,
        steps: e.steps[locale],
        illustration: e.illustration,
        status: e.status,
        createdBy: null,
      };
      return validate(result) ? [] : [`${e.id}: ${validate.errors?.map((x) => `${x.instancePath} ${x.message}`).join('; ')}`];
    });
    expect(exercises.length).toBeGreaterThan(800);
    expect(refused).toEqual([]);
  });
});
