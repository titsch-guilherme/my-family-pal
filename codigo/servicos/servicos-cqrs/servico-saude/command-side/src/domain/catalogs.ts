// Product libraries defined in the requirements (single source, no copy): the base exercise catalog
// (ART-EXERCICIOS, RN-SAU-EXERCICIO-001) and the measure catalog with the assessment protocols (ART-MEDIDAS,
// RN-SAU-PROGRESSO-009). The service loads the published version; esbuild bundles the JSON into the Lambda.
import EXERCISES from '../../../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json' with { type: 'json' };
import MEASURES from '../../../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-medidas/catalogo-de-medidas.json' with { type: 'json' };
import NUTRITION_GOALS from '../../../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-objetivos-nutricionais/catalogo-de-objetivos-nutricionais.json' with { type: 'json' };

export type Locale = 'pt-BR' | 'en-US';
export type MuscleGroup =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'forearms' | 'abs' | 'lower_back'
  | 'glutes' | 'quadriceps' | 'hamstrings' | 'calves' | 'full_body' | 'cardio';
export type Equipment =
  | 'barbell' | 'dumbbell_pair' | 'dumbbell_single' | 'machine' | 'cable' | 'kettlebell' | 'band' | 'bodyweight' | 'other';
export type LogType = 'weight_reps' | 'reps' | 'duration' | 'distance_duration';
/** How the time of an exercise done by time is counted (RN-SAU-EXERCICIO-002, RF-SAU-EXECUCAO-016). */
export type TimerMode = 'countdown' | 'stopwatch';

export interface BaseExercise {
  readonly id: string;
  readonly status: 'active' | 'inactive';
  readonly name: Readonly<Record<Locale, string>>;
  readonly primaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly secondaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly equipment: Equipment;
  readonly logType: LogType;
  /** Only in the exercises done by time. */
  readonly timerMode?: TimerMode;
}

export type MeasureGroup = 'body_weight' | 'body_composition' | 'circumference' | 'skinfold';

export interface Measure {
  readonly id: string;
  readonly group: MeasureGroup;
  /** Catalog unit id: `kg`, `cm`, `mm` or `percent`. */
  readonly unit: string;
}

export interface Protocol {
  readonly id: string;
  readonly sex: 'male' | 'female' | 'any';
  readonly measures: ReadonlyArray<string>;
}

export const BASE_EXERCISES: ReadonlyArray<BaseExercise> = (EXERCISES as unknown as { exercises: BaseExercise[] }).exercises;
export const MEASURE_LIST: ReadonlyArray<Measure> = (MEASURES as unknown as { measures: Measure[] }).measures;
export const PROTOCOLS: ReadonlyArray<Protocol> = (MEASURES as unknown as { protocols: Protocol[] }).protocols;

const baseById = new Map(BASE_EXERCISES.map((e) => [e.id, e]));
const measureById = new Map(MEASURE_LIST.map((m) => [m.id, m]));

/**
 * The timer mode an exercise has: none when it is not done by time; distance and time is always a stopwatch; the others
 * keep the mode chosen, which without a choice is the countdown (RN-SAU-EXERCICIO-002).
 */
export const timerModeOf = (logType: LogType, chosen?: TimerMode): TimerMode | undefined =>
  logType === 'distance_duration' ? 'stopwatch' : logType === 'duration' ? (chosen ?? 'countdown') : undefined;

export const baseExercise = (id: string): BaseExercise | undefined => baseById.get(id);
export const measure = (id: string): Measure | undefined => measureById.get(id);
export const protocol = (id: string): Protocol | undefined => PROTOCOLS.find((p) => p.id === id);

/** Weekly physical activity levels of the health profile (RN-SAU-PROGRESSO-011): ids of the nutrition goals catalog. */
export const ACTIVITY_LEVELS: ReadonlySet<string> = new Set(
  (NUTRITION_GOALS as unknown as { activityLevels: Array<{ id: string }> }).activityLevels.map((a) => a.id),
);

export const BODY_WEIGHT = 'body-weight';
export const BODY_FAT = 'body-fat-percentage';
