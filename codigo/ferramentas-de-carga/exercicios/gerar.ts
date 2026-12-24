// Generator of the base exercise catalog (ART-EXERCICIOS, BL-SAU-CARGA-01, ADR-0074 item 7). Reads the
// free-exercise-db (Unlicense) at a pinned commit and rewrites
// 01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json:
//   - the curated exercises already in the catalog keep their ids, names and steps; the free-exercise-db item that is
//     the same exercise is linked to them (LINKS) and not added again;
//   - the others are mapped to the closed lists of the artifact (muscles, equipment, log type); one that does not fit
//     comes in as `inactive` and goes to the report;
//   - pt-BR comes from machine translation (Apple's on-device Translation, `traduzir.swift`), cached in
//     traducoes.pt-BR.json so the output is deterministic, and marked `translation: machine` (PQ-355);
//   - the review (revisao.ts and the revisao-*.json files) goes on top: pt-BR names, synonyms and steps, marked
//     `translation: reviewed`, and corrections of muscles, equipment and log type;
//   - no images (SAU-P-17): `illustration` stays null;
//   - the exercises of per-side-catalogo.csv marked "novo do CSV" (FB-EXR-04) come from novos-do-csv.json, after the
//     generated ones, with `source: per-side-catalogo.csv`;
//   - reativados.json turns back on inactive exercises the review kept, with their steps;
//   - `timerMode` (RN-SAU-EXERCICIO-010) comes from modo-de-tempo.json, which must list every timed exercise once;
//   - `perSide` (FB-EXR-03) comes from the per_side column of per-side-catalogo.csv, which must list every exercise.
// It also writes manifesto.json and relatorio.md next to it. Run on the Mac of whoever prepares the load:
//
//   node codigo/ferramentas-de-carga/exercicios/gerar.ts --fonte <exercises.json of the pinned commit> --versao 2026-12-14
//
// To apply only a change in the review files, without the source, over the catalog already generated:
//
//   node codigo/ferramentas-de-carga/exercicios/gerar.ts --so-revisao --versao 2026-12-15
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { applyReview, checkReview, readReview, type Classification, type GeneratedExercise, type Review } from './revisao.ts';

export const SOURCE = {
  repo: 'https://github.com/yuhonas/free-exercise-db',
  commit: '1970b4a8326c2e2f65d289aca7f9b7420fddf48e',
  file: 'dist/exercises.json',
  sha256: '11a126919fd0778c7fc9b696ecee9f003876bd854f830d9def5fe02727884755',
  license: 'Unlicense (domínio público)',
};

/** Curated exercise id -> the same exercise in the free-exercise-db (reviewed by hand; null = not there). */
export const LINKS: Readonly<Record<string, string | null>> = {
  'barbell-bench-press': 'Barbell_Bench_Press_-_Medium_Grip',
  'incline-dumbbell-press': 'Incline_Dumbbell_Press',
  'push-up': 'Pushups',
  'cable-crossover': 'Cable_Crossover',
  'dumbbell-fly': 'Dumbbell_Flyes',
  'pull-up': 'Pullups',
  'lat-pulldown': 'Wide-Grip_Lat_Pulldown',
  'barbell-bent-over-row': 'Bent_Over_Barbell_Row',
  'one-arm-dumbbell-row': 'One-Arm_Dumbbell_Row',
  'dumbbell-pullover': 'Bent-Arm_Dumbbell_Pullover',
  'seated-cable-row': 'Seated_Cable_Rows',
  deadlift: 'Barbell_Deadlift',
  'overhead-press': 'Standing_Military_Press',
  'seated-dumbbell-shoulder-press': 'Seated_Dumbbell_Press',
  'lateral-raise': 'Side_Lateral_Raise',
  'face-pull': 'Face_Pull',
  'dumbbell-shrug': 'Dumbbell_Shrug',
  'barbell-curl': 'Barbell_Curl',
  'hammer-curl': 'Hammer_Curls',
  'dumbbell-curl': 'Dumbbell_Alternate_Bicep_Curl',
  'triceps-rope-pushdown': 'Triceps_Pushdown_-_Rope_Attachment',
  'overhead-dumbbell-triceps-extension': 'Standing_Dumbbell_Triceps_Extension',
  'bench-dip': 'Bench_Dips',
  'back-squat': 'Barbell_Squat',
  'goblet-squat': 'Goblet_Squat',
  'leg-press-45': 'Leg_Press',
  'leg-extension': 'Leg_Extensions',
  'lying-leg-curl': 'Lying_Leg_Curls',
  'barbell-hip-thrust': 'Barbell_Hip_Thrust',
  'romanian-deadlift': 'Stiff-Legged_Dumbbell_Deadlift',
  'walking-lunge': 'Dumbbell_Lunges',
  'standing-calf-raise': 'Standing_Calf_Raises',
  plank: 'Plank',
  crunch: 'Crunches',
  'hanging-leg-raise': 'Hanging_Leg_Raise',
  'back-extension': 'Hyperextensions_Back_Extensions',
  'kettlebell-swing': 'One-Arm_Kettlebell_Swings',
  'band-pull-apart': 'Band_Pull_Apart',
  burpee: 'Burpees',
  running: 'Running_Treadmill',
  'treadmill-walk': 'Walking_Treadmill',
  'stationary-bike': 'Bicycling_Stationary',
  'rowing-machine': 'Rowing_Stationary',
  'freestyle-swim': 'Swimming_Freestyle',
  'jump-rope': 'Rope_Jumping',
};

const MUSCLE: Readonly<Record<string, string | null>> = {
  abdominals: 'abs',
  abductors: 'glutes',
  adductors: 'quadriceps',
  biceps: 'biceps',
  calves: 'calves',
  chest: 'chest',
  forearms: 'forearms',
  glutes: 'glutes',
  hamstrings: 'hamstrings',
  lats: 'back',
  'lower back': 'lower_back',
  'middle back': 'back',
  neck: null,
  quadriceps: 'quadriceps',
  shoulders: 'shoulders',
  traps: 'back',
  triceps: 'triceps',
};

const EQUIPMENT: Readonly<Record<string, string>> = {
  'body only': 'bodyweight',
  barbell: 'barbell',
  'e-z curl bar': 'barbell',
  dumbbell: 'dumbbell_pair',
  cable: 'cable',
  machine: 'machine',
  kettlebells: 'kettlebell',
  bands: 'band',
};

export interface FreeExercise {
  readonly id: string;
  readonly name: string;
  readonly force?: string | null;
  readonly equipment?: string | null;
  readonly primaryMuscles: ReadonlyArray<string>;
  readonly secondaryMuscles: ReadonlyArray<string>;
  readonly instructions: ReadonlyArray<string>;
  readonly category: string;
}

export interface Mapped {
  readonly id: string;
  readonly status: 'active' | 'inactive';
  readonly nameEn: string;
  readonly stepsEn: string[];
  readonly primaryMuscles: string[];
  readonly secondaryMuscles: string[];
  readonly equipment: string;
  readonly logType: string;
  readonly inactiveReason?: string;
}

export const slug = (id: string) => id.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const muscles = (list: ReadonlyArray<string>) => [...new Set(list.map((m) => MUSCLE[m]).filter((m): m is string => !!m))];

export function mapExercise(e: FreeExercise): Mapped {
  const name = e.name.trim();
  const words = ` ${name.toLowerCase()} `;
  let equipment = EQUIPMENT[e.equipment ?? ''] ?? 'other';
  if (equipment === 'dumbbell_pair' && /\b(one[- ]arm|single|one[- ]leg|alternat)/.test(words)) equipment = 'dumbbell_single';
  let logType: string;
  if (e.category === 'cardio') logType = /\b(run|jog|walk|row|bik|cycl|swim|sprint)/.test(words) ? 'distance_duration' : 'duration';
  else if (e.category === 'stretching' || e.force === 'static') logType = 'duration';
  else if (equipment === 'bodyweight' || e.category === 'plyometrics' || equipment === 'band') logType = 'reps';
  else logType = 'weight_reps';
  const primary = muscles(e.primaryMuscles).slice(0, 3);
  const secondary = muscles(e.secondaryMuscles).filter((m) => !primary.includes(m)).slice(0, 5);
  const finalPrimary = e.category === 'cardio' ? ['cardio'] : primary;
  const steps = e.instructions.map((s) => s.trim()).filter((s) => s !== '');
  const reason = finalPrimary.length === 0 ? NO_MUSCLE : steps.length === 0 ? NO_STEPS : undefined;
  return {
    id: slug(e.id),
    status: reason ? 'inactive' : 'active',
    nameEn: name,
    stepsEn: steps,
    primaryMuscles: finalPrimary,
    secondaryMuscles: e.category === 'cardio' ? [] : secondary,
    equipment,
    logType,
    ...(reason ? { inactiveReason: reason } : {}),
  };
}

const CSV_SOURCE = 'per-side-catalogo.csv';

/** per-side-catalogo.csv: id -> { per side, new } (the CSV has no quoted commas in the columns read here). */
function readPerSide(here: string): Map<string, { perSide: boolean; added: boolean }> {
  const [header, ...lines] = readFileSync(join(here, CSV_SOURCE), 'utf8').trim().split(/\r?\n/);
  const cols = header!.replace(/^\uFEFF/, '').split(',').map((c) => c.trim());
  const at = (name: string) => {
    const i = cols.indexOf(name);
    if (i < 0) throw new Error(`${CSV_SOURCE}: no column ${name}`);
    return i;
  };
  const [id, origin, perSide] = [at('id'), at('origem'), at('per_side')];
  const out = new Map<string, { perSide: boolean; added: boolean }>();
  for (const line of lines) {
    const c = line.split(',');
    // Names may hold commas: the id is first and the last two columns are unilateral and per_side.
    const flag = c[c.length - (cols.length - perSide)]!.trim();
    const from = c[c.length - (cols.length - origin)]!.trim();
    if (flag !== 'sim' && flag !== 'não') throw new Error(`${CSV_SOURCE}: per_side of ${c[id]} is ${flag}`);
    if (out.has(c[id]!)) throw new Error(`${CSV_SOURCE}: ${c[id]} twice`);
    out.set(c[id]!, { perSide: flag === 'sim', added: from !== 'catálogo' });
  }
  return out;
}

/** The new exercises of the CSV (novos-do-csv.json), in the catalog format. */
function readAdded(here: string): Record<string, unknown>[] {
  const file = JSON.parse(readFileSync(join(here, 'novos-do-csv.json'), 'utf8')) as { exercicios: Record<string, unknown>[] };
  return file.exercicios.map((e) => ({ ...e, source: CSV_SOURCE }));
}

const TIMED: ReadonlyArray<unknown> = ['duration', 'distance_duration'];
type TimerMode = 'countdown' | 'stopwatch';

/** modo-de-tempo.json: how the app times each timed exercise (RN-SAU-EXERCICIO-010). */
function readTimerModes(here: string): Map<string, TimerMode> {
  const file = JSON.parse(readFileSync(join(here, 'modo-de-tempo.json'), 'utf8')) as Record<TimerMode, string[]>;
  const out = new Map<string, TimerMode>();
  for (const mode of ['countdown', 'stopwatch'] as const) {
    for (const id of file[mode]) {
      if (out.has(id)) throw new Error(`modo-de-tempo.json: ${id} twice`);
      out.set(id, mode);
    }
  }
  return out;
}

interface Catalog {
  readonly version: string;
  readonly exercises: ReadonlyArray<Record<string, unknown> & { readonly id: string }>;
}

const NO_STEPS = 'sem passos';
const NO_MUSCLE = 'sem músculo principal na lista';

const label = (value: unknown) => (Array.isArray(value) ? value.join(', ') || 'nenhum' : String(value));

function report(version: string, curated: number, generated: ReadonlyArray<GeneratedExercise>, review: Review): string {
  const inactive = generated.filter((e) => e.status === 'inactive');
  const reviewed = generated.filter((e) => e.translation === 'reviewed').length;
  const linked = Object.values(LINKS).filter((x) => !!x).length;
  const changes = Object.entries(review.classification).flatMap(([id, { motivo, de, para }]) =>
    (Object.keys(para) as Array<keyof Classification>).map((field) => `| ${id} | ${field} | ${label(de[field])} | ${label(para[field])} | ${motivo} |`),
  );
  return [
    `# Relatório do catálogo de exercícios ${version}`,
    '',
    `Gerado por \`codigo/ferramentas-de-carga/exercicios/gerar.ts\` do free-exercise-db no commit \`${SOURCE.commit}\` (ADR-0074 item 7). ${curated} curados (${linked} ligados a um item da fonte), ${generated.length} gerados, ${inactive.length} inativos.`,
    '',
    `- **Tradução:** pt-BR revisado em ${reviewed} de ${generated.length} (\`translation: reviewed\`, textos em \`revisao-nomes.pt-BR.json\` e \`revisao-passos.pt-BR.json\`). A revisão foi feita pelo Claude a pedido do responsável (PQ-355). O que não está na revisão fica com a tradução automática do aparelho (Translation da Apple, cache em \`traducoes.pt-BR.json\`), marcada \`translation: machine\`.`,
    '- **Imagens:** não entram (`SAU-P-17`).',
    '- **Mapeamento:** `MUSCLE`, `EQUIPMENT` e a regra do tipo de registro em `gerar.ts` (`mapExercise`), com as correções de `revisao-classificacao.json` (tabela abaixo).',
    '',
    '## Inativos',
    '',
    '| Exercício | Motivo |',
    '|---|---|',
    ...inactive.map((e) => `| ${e.id} | ${e.primaryMuscles.length === 0 ? NO_MUSCLE : NO_STEPS} |`),
    '',
    `## Classificação corrigida (${Object.keys(review.classification).length} exercícios)`,
    '',
    '| Exercício | Campo | Mapeamento | Revisão | Motivo |',
    '|---|---|---|---|---|',
    ...changes,
    '',
  ].join('\n');
}

/** The source mapped and machine-translated, before the review. */
function fromSource(file: string, here: string, curated: Catalog['exercises']): GeneratedExercise[] {
  const raw = readFileSync(file);
  const hash = createHash('sha256').update(raw).digest('hex');
  if (hash !== SOURCE.sha256) throw new Error(`${file}: SHA-256 ${hash} is not the pinned ${SOURCE.sha256}`);
  const source = JSON.parse(raw.toString('utf8')) as FreeExercise[];
  const curatedIds = new Set(curated.map((x) => x.id));
  const linked = new Set(Object.values(LINKS).filter((x): x is string => !!x));
  for (const id of curatedIds) if (!(id in LINKS)) throw new Error(`curated exercise ${id} has no entry in LINKS`);
  // A source item whose id is already a curated one (another variant of it) gets its equipment as a suffix.
  const sourceIdOf = new Map<string, string>();
  const mapped = source
    .filter((e) => !linked.has(e.id))
    .map((e) => {
      const m = mapExercise(e);
      const id = curatedIds.has(m.id) ? `${m.id}-${m.equipment.replace(/_/g, '-')}` : m.id;
      sourceIdOf.set(id, e.id);
      return { ...m, id };
    })
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  const ids = new Set<string>();
  for (const m of mapped) {
    if (curatedIds.has(m.id) || ids.has(m.id)) throw new Error(`${m.id} is not unique`);
    ids.add(m.id);
  }

  // Machine translation of what is not cached yet.
  const cachePath = join(here, 'traducoes.pt-BR.json');
  const cache = existsSync(cachePath) ? (JSON.parse(readFileSync(cachePath, 'utf8')) as Record<string, string>) : {};
  const texts = [...new Set(mapped.flatMap((m) => [m.nameEn, ...m.stepsEn]))];
  const missing = texts.filter((t) => cache[t] === undefined);
  if (missing.length > 0) {
    const bin = join(tmpdir(), 'mfp-traduzir');
    execFileSync('swiftc', ['-parse-as-library', '-O', join(here, 'traduzir.swift'), '-o', bin], { stdio: 'inherit' });
    const out = execFileSync(bin, [], { input: JSON.stringify(missing), maxBuffer: 64 * 1024 * 1024 });
    Object.assign(cache, JSON.parse(out.toString('utf8')) as Record<string, string>);
    const sorted = Object.fromEntries(Object.entries(cache).sort(([a], [b]) => (a < b ? -1 : 1)));
    writeFileSync(cachePath, `${JSON.stringify(sorted, null, 2)}\n`);
  }
  const pt = (t: string) => {
    const v = cache[t];
    if (v === undefined) throw new Error(`no translation for: ${t}`);
    return v;
  };
  return mapped.map((m) => ({
    id: m.id,
    status: m.status,
    name: { 'pt-BR': pt(m.nameEn), 'en-US': m.nameEn },
    synonyms: { 'pt-BR': [], 'en-US': [] },
    primaryMuscles: m.primaryMuscles,
    secondaryMuscles: m.secondaryMuscles,
    equipment: m.equipment,
    logType: m.logType,
    steps: { 'pt-BR': m.stepsEn.map(pt), 'en-US': m.stepsEn },
    illustration: null,
    translation: 'machine',
    source: `free-exercise-db:${sourceIdOf.get(m.id)}`,
  }));
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { fonte: { type: 'string' }, 'so-revisao': { type: 'boolean' }, versao: { type: 'string' } } });
  if (!values.versao || !values.fonte === !values['so-revisao']) throw new Error('usage: (--fonte <exercises.json> | --so-revisao) --versao AAAA-MM-DD');
  const here = import.meta.dirname;
  const artifactPath = join(here, '../../../01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json');
  const artifact = JSON.parse(readFileSync(artifactPath, 'utf8')) as Catalog;
  const strip = <T extends Record<string, unknown>>(x: T): T => {
    const { perSide: _, timerMode: __, ...rest } = x;
    return rest as T;
  };
  const curated = artifact.exercises.filter((x) => x['translation'] === undefined && x['source'] === undefined).map(strip);
  const review = readReview(here);
  const base = values.fonte
    ? fromSource(values.fonte, here, curated)
    : (artifact.exercises
        .filter((x) => x['source'] !== CSV_SOURCE && !(x['translation'] === undefined && x['source'] === undefined))
        .map(strip) as unknown as GeneratedExercise[]);
  checkReview(base, review);
  const generated = base.map((e) => applyReview(e, review));
  // Inactive exercises the module 03 review turned back on (r27), with the steps the source lacks.
  const revived = (JSON.parse(readFileSync(join(here, 'reativados.json'), 'utf8')) as { exercicios: Record<string, { steps: GeneratedExercise['steps'] }> }).exercicios;
  for (const [id, r] of Object.entries(revived)) {
    const i = generated.findIndex((e) => e.id === id);
    if (i < 0) throw new Error(`reativados.json: ${id} is not a generated exercise`);
    // The steps are written in both languages here, so the translation counts as reviewed on every run.
    generated[i] = { ...generated[i]!, status: 'active', steps: r.steps, translation: 'reviewed' };
  }
  const added = readAdded(here);
  const perSide = readPerSide(here);
  const all = [...curated, ...(generated as unknown as Record<string, unknown>[]), ...added];
  const ids = new Set(all.map((x) => x['id'] as string));
  if (ids.size !== all.length) throw new Error('an id of novos-do-csv.json is already in the catalog');
  for (const x of all) {
    const row = perSide.get(x['id'] as string);
    if (!row) throw new Error(`${CSV_SOURCE} has no row for ${String(x['id'])}`);
    if (row.added !== (x['source'] === CSV_SOURCE)) throw new Error(`${CSV_SOURCE}: origem of ${String(x['id'])} does not match novos-do-csv.json`);
  }
  for (const id of perSide.keys()) if (!ids.has(id)) throw new Error(`${CSV_SOURCE} lists ${id}, which is not in the catalog`);
  const timerModes = readTimerModes(here);
  for (const x of all) {
    const id = x['id'] as string;
    if (TIMED.includes(x['logType']) !== timerModes.has(id)) throw new Error(`modo-de-tempo.json: ${id} has log type ${String(x['logType'])}`);
    if (x['logType'] === 'distance_duration' && timerModes.get(id) !== 'stopwatch') throw new Error(`modo-de-tempo.json: ${id} covers a distance and must be a stopwatch`);
  }
  for (const id of timerModes.keys()) if (!ids.has(id)) throw new Error(`modo-de-tempo.json lists ${id}, which is not in the catalog`);
  const exercises = all.map((x) => {
    const timerMode = timerModes.get(x['id'] as string);
    return { ...x, ...(timerMode ? { timerMode } : {}), perSide: perSide.get(x['id'] as string)!.perSide };
  });
  const next = { ...artifact, version: values.versao, exercises };
  writeFileSync(artifactPath, `${JSON.stringify(next, null, 2)}\n`);
  const linked = Object.values(LINKS).filter((x) => !!x).length;
  const inactive = generated.filter((e) => e.status === 'inactive').length;
  const reviewed = generated.filter((e) => e.translation === 'reviewed').length;
  writeFileSync(
    join(here, 'manifesto.json'),
    `${JSON.stringify({ catalogo: 'ART-EXERCICIOS', versao: values.versao, fonte: SOURCE, curados: curated.length, ligados: linked, gerados: generated.length, revisados: reviewed, inativos: inactive, novosDoCsv: added.length, porLado: exercises.filter((x) => x.perSide).length, contagemRegressiva: exercises.filter((x) => x.timerMode === 'countdown').length, cronometro: exercises.filter((x) => x.timerMode === 'stopwatch').length, sha256: createHash('sha256').update(readFileSync(artifactPath)).digest('hex') }, null, 2)}\n`,
  );
  writeFileSync(join(here, 'relatorio.md'), report(values.versao, curated.length, generated, review));
  console.log(`ART-EXERCICIOS ${values.versao}: ${curated.length} curated, ${generated.length} generated (${reviewed} reviewed, ${inactive} inactive), ${added.length} from the CSV, ${exercises.filter((x) => x.perSide).length} per side`);
}
