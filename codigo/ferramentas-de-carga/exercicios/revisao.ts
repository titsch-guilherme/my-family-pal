// Review of the generated exercises (PQ-355): corrections kept next to the generator and applied on top of the machine
// translation and of the automatic mapping, so regenerating the catalog never loses them. Three files:
//   - revisao-nomes.pt-BR.json: name and search synonyms by exercise id;
//   - revisao-passos.pt-BR.json: steps by their English text, plus exceptions by id where a step the source repeats in
//     several exercises is wrong in one of them;
//   - revisao-classificacao.json: muscles, equipment and log type by id, with the value it replaces and the reason.
// An exercise is `translation: reviewed` only when its name and every step are in the review; otherwise it keeps the
// machine text and `machine`.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Classification {
  readonly primaryMuscles: ReadonlyArray<string>;
  readonly secondaryMuscles: ReadonlyArray<string>;
  readonly equipment: string;
  readonly logType: string;
}

export interface GeneratedExercise extends Classification {
  readonly id: string;
  readonly status: string;
  readonly name: Readonly<Record<'pt-BR' | 'en-US', string>>;
  readonly synonyms: Readonly<Record<'pt-BR' | 'en-US', ReadonlyArray<string>>>;
  readonly steps: Readonly<Record<'pt-BR' | 'en-US', ReadonlyArray<string>>>;
  readonly illustration: string | null;
  readonly translation: string;
  readonly source: string;
}

export interface Review {
  readonly names: Readonly<Record<string, { readonly nome: string; readonly sinonimos: ReadonlyArray<string> }>>;
  readonly steps: {
    readonly passos: Readonly<Record<string, string>>;
    readonly excecoes: Readonly<Record<string, { readonly motivo: string; readonly passos: Readonly<Record<string, string>> }>>;
  };
  readonly classification: Readonly<
    Record<string, { readonly motivo: string; readonly de: Partial<Classification>; readonly para: Partial<Classification> }>
  >;
}

const FIELDS = ['primaryMuscles', 'secondaryMuscles', 'equipment', 'logType'] as const;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function readReview(dir: string): Review {
  const read = (file: string) => JSON.parse(readFileSync(join(dir, file), 'utf8'));
  return {
    names: read('revisao-nomes.pt-BR.json'),
    steps: read('revisao-passos.pt-BR.json'),
    classification: read('revisao-classificacao.json'),
  };
}

/** Every id and step text of the review must exist in the catalog: a leftover means the source changed. */
export function checkReview(exercises: ReadonlyArray<GeneratedExercise>, review: Review): void {
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const texts = new Set(exercises.flatMap((e) => e.steps['en-US']));
  for (const id of [...Object.keys(review.names), ...Object.keys(review.classification), ...Object.keys(review.steps.excecoes)]) {
    if (!byId.has(id)) throw new Error(`the review names ${id}, which is not a generated exercise`);
  }
  for (const text of Object.keys(review.steps.passos)) if (!texts.has(text)) throw new Error(`no exercise has the reviewed step: ${text}`);
  for (const [id, { passos }] of Object.entries(review.steps.excecoes)) {
    for (const text of Object.keys(passos)) {
      if (!byId.get(id)?.steps['en-US'].includes(text)) throw new Error(`${id} does not have the reviewed step: ${text}`);
    }
  }
}

/** Idempotent: an exercise already reviewed comes out equal. */
export function applyReview(exercise: GeneratedExercise, review: Review): GeneratedExercise {
  const { id } = exercise;
  const name = review.names[id];
  const exceptions = review.steps.excecoes[id]?.passos ?? {};
  const steps = exercise.steps['en-US'].map((text, i) => exceptions[text] ?? review.steps.passos[text] ?? exercise.steps['pt-BR'][i]!);
  const complete = !!name && exercise.steps['en-US'].every((text) => (exceptions[text] ?? review.steps.passos[text]) !== undefined);
  const change = review.classification[id];
  for (const field of FIELDS) {
    const to = change?.para[field];
    if (to === undefined) continue;
    if (!same(exercise[field], change?.de[field]) && !same(exercise[field], to)) {
      throw new Error(`${id}.${field} is ${JSON.stringify(exercise[field])}: review the entry in revisao-classificacao.json`);
    }
  }
  return {
    ...exercise,
    ...(name ? { name: { ...exercise.name, 'pt-BR': name.nome }, synonyms: { ...exercise.synonyms, 'pt-BR': name.sinonimos } } : {}),
    ...change?.para,
    steps: { ...exercise.steps, 'pt-BR': steps },
    translation: complete ? 'reviewed' : 'machine',
  };
}
