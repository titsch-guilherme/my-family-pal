// Texts of the catalog that the system writes by itself in the cards of an action (ADR-0056 §3): the app only gets the
// value of each line, already in the language of the person. Usage: `pnpm generate:texts`; tests/tool-catalog.test.ts fails
// when the committed file is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CATALOG = new URL('../../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json', import.meta.url);
const MEASURES = new URL('../../../../01-requisitos-funcionais/_artefatos/catalogo-de-medidas/catalogo-de-medidas.json', import.meta.url);
const PORTIONS = new URL('../../../../01-requisitos-funcionais/_artefatos/catalogo-de-medidas-de-porcao/catalogo-de-medidas-de-porcao.json', import.meta.url);
const EXERCISES = new URL('../../../../01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json', import.meta.url);
const FOOD_CATEGORIES = new URL('../../../../01-requisitos-funcionais/_artefatos/catalogo-de-categorias-de-alimentos/catalogo-de-categorias-de-alimentos.json', import.meta.url);
const NUTRIENTS = new URL('../../../../01-requisitos-funcionais/_artefatos/catalogo-de-nutrientes/catalogo-de-nutrientes.json', import.meta.url);
const RESTRICTIONS = new URL('../../../../01-requisitos-funcionais/_artefatos/catalogo-de-restricoes-alimentares/catalogo-de-restricoes-alimentares.json', import.meta.url);
export const OUTPUT = new URL('../src/adapters/outbound/tools/card-lines.generated.ts', import.meta.url);

const KEYS = [
  'adult.editName',
  'adult.demoteBody',
  'adult.demoteSelfBody',
  'addFood.quickCalories',
  'adult.demoteSelfTitle',
  'adult.demoteTitle',
  'adult.leaveItems',
  'adult.leaveTitle',
  'adult.promoteBody',
  'adult.promoteTitle',
  'adult.removeItems',
  'assessment.confirmTitle',
  'assessment.protocolCustomName',
  'assistant.actions.summary.logWeight',
  'assistant.confirm.title.cancelInvite',
  'assistant.confirm.title.removeMember',
  'assistant.suggestion.invite',
  'badge.dependent',
  'dependent.cancelLinkBody',
  'dependent.cancelLinkTitle',
  'dependent.convertItems',
  'dependent.convertTitle',
  'dependent.linkPending',
  'dependent.removeItems',
  'dependent.removeTitle',
  'dependent.renewLink',
  'dependent.shareLink',
  'dependent.unlinkBody',
  'dependent.unlinkTitle',
  'diary.atePlanned',
  'diary.copyMealFromOtherDay',
  'diary.editEntry',
  'exercises.createTitle',
  'exercises.deleteBody',
  'exercises.deleteBodyOne',
  'exercises.deleteBodyUnused',
  'exercises.deleteTitle',
  'exercises.editTitle',
  'family.addDependent',
  'family.rename',
  'foods.addMeasure',
  'foods.addToFamily',
  'foods.allergensAndDiets',
  'foods.createFood',
  'foods.deleteBody',
  'foods.editFood',
  'foods.fitsDiets',
  'foods.measureEquals',
  'goals.archive',
  'goals.archived',
  'goals.completeGoal',
  'goals.completed',
  'goals.create',
  'goals.dateToday',
  'goals.dateYesterday',
  'goals.deleteBody',
  'goals.deleteSimpleBody',
  'goals.deleteTitle',
  'goals.due',
  'goals.editTitle',
  'goals.noDeadline',
  'goals.percentDone',
  'goals.reactivate',
  'health.durationMinutes',
  'menu.adjustMeal',
  'menu.approveBody',
  'menu.approveTitle',
  'menu.generate',
  'menu.includeLateSnack',
  'menu.rangeSameMonth',
  'menu.rangeTwoMonths',
  'menu.repeatOtherDays',
  'menu.repeatWeek',
  'menu.replaceApprovedHint',
  'menu.replaceDraftHint',
  'menu.replaceWeekBody',
  'menu.replaceWeekTitle',
  'menu.statusApproved',
  'menu.statusDraft',
  'menu.title',
  'nutrition.afternoonSnack',
  'nutrition.allergensMissing',
  'nutrition.breakfast',
  'nutrition.carbs',
  'nutrition.contains',
  'nutrition.deleteNamed',
  'nutrition.dinner',
  'nutrition.fat',
  'nutrition.favorite',
  'nutrition.lateSnack',
  'nutrition.lunch',
  'nutrition.markFavorite',
  'nutrition.protein',
  'nutrition.serving',
  'nutrition.servings',
  'nutrition.unmarkFavorite',
  'nutrition.valuesPer',
  'pending.cancelBody',
  'pending.invite',
  'pending.renew',
  'pending.validUntil',
  'preferences.language',
  'preferences.languageEnglish',
  'preferences.languagePortuguese',
  'preferences.languageSystem',
  'preferences.title',
  'preferences.units',
  'preferences.unitsBodyMeasures',
  'preferences.unitsBodyWeight',
  'preferences.unitsFood',
  'preferences.unitsImperial',
  'preferences.unitsInternational',
  'preferences.unitsTrainingLoad',
  'progress.deleteBody',
  'progress.deleteTitle',
  'progress.recordAnyMeasure',
  'recipes.newRecipeTitle',
  'recipes.perServingUnit',
  'recipes.deleteBodyPlain',
  'recipes.editTitle',
  'recipes.instructions',
  'progress.today',
  'recipes.logToDiary',
  'recipes.macroLine',
  'recipes.minutes',
  'restrictions.explain',
  'restrictions.noDiet',
  'restrictions.title',
  'role.admin',
  'role.member',
  'targets.editTitle',
  'targets.remove',
  'targets.removeBody',
  'targets.removeTitle',
  'targets.title',
  'workouts.activeWorkoutPlan',
  'workouts.editTitle',
  'workouts.archive',
  'workouts.archiveBody',
  'workouts.archiveTitle',
  'workouts.chooseOtherHelp',
  'workouts.chooseOwnHelp',
  'workouts.copy',
  'workouts.copyBlankWeights',
  'workouts.copyBody',
  'workouts.copyReplacesPlan',
  'workouts.copyTitle',
  'workouts.countExercises',
  'workouts.countExercisesOne',
  'workouts.countRests',
  'workouts.countRestsOne',
  'workouts.countWorkouts',
  'workouts.countWorkoutsOne',
  'workouts.cycleSummary',
  'workouts.createWorkoutPlan',
  'workouts.dayN',
  'workouts.newWorkout',
  'workouts.superset',
  'workouts.deletePlanBody',
  'workouts.deleteTitle',
  'workouts.deleteWorkoutBody',
  'workouts.logDoneTitle',
  'workouts.planByWeekday',
  'workouts.removeFromPlan',
  'workouts.removeFromPlanCycleBody',
  'workouts.removeFromPlanTitle',
  'workouts.removeFromPlanWeeklyBody',
  'workouts.useThisPlan',
];

type Entry = Readonly<Record<'en-US' | 'pt-BR', string | readonly string[]>>;

export const generate = (): string => {
  const { textos } = JSON.parse(readFileSync(CATALOG, 'utf8')) as { readonly textos: Readonly<Record<string, Entry>> };
  const texts = Object.fromEntries(
    KEYS.map((key) => {
      const entry = textos[key];
      if (!entry) throw new Error(`${key} is not in the catalog.`);
      return [key, { 'en-US': [entry['en-US']].flat(), 'pt-BR': [entry['pt-BR']].flat() }];
    }),
  );
  const { units, measures, protocols } = JSON.parse(readFileSync(MEASURES, 'utf8')) as {
    readonly units: ReadonlyArray<{ readonly id: string; readonly symbol: string }>;
    readonly measures: ReadonlyArray<{ readonly id: string; readonly unit: string; readonly name: Readonly<Record<'en-US' | 'pt-BR', string>> }>;
    readonly protocols: ReadonlyArray<{ readonly id: string; readonly name: Readonly<Record<'en-US' | 'pt-BR', string>>; readonly measures: readonly string[] }>;
  };
  const named = Object.fromEntries(measures.map(({ id, unit, name }) => [id, { unit: units.find((each) => each.id === unit)?.symbol ?? unit, 'en-US': name['en-US'], 'pt-BR': name['pt-BR'] }]));
  const assessments = Object.fromEntries(protocols.map(({ id, name, measures: required }) => [id, { ...name, measures: required }]));
  type Named = { readonly id: string; readonly name: Readonly<Record<'en-US' | 'pt-BR', string>> };
  const { foodSpecificKinds, measures: universal } = JSON.parse(readFileSync(PORTIONS, 'utf8')) as { readonly foodSpecificKinds: readonly Named[]; readonly measures: ReadonlyArray<Named & { readonly kind: 'mass' | 'volume'; readonly baseAmount: number }> };
  const namesOf = (items: readonly Named[]) => Object.fromEntries(items.map(({ id, name }) => [id, { 'en-US': name['en-US'], 'pt-BR': name['pt-BR'] }]));
  const { allergens, diets, restrictions } = JSON.parse(readFileSync(RESTRICTIONS, 'utf8')) as Readonly<Record<'allergens' | 'diets' | 'restrictions', readonly Named[]>>;
  const { categories } = JSON.parse(readFileSync(FOOD_CATEGORIES, 'utf8')) as { readonly categories: readonly Named[] };
  const { nutrients } = JSON.parse(readFileSync(NUTRIENTS, 'utf8')) as { readonly nutrients: ReadonlyArray<Named & { readonly unit: string }> };
  const portions = Object.fromEntries(universal.map(({ id, kind, baseAmount, name }) => [id, { unit: kind === 'mass' ? 'g' : 'mL', baseAmount, 'en-US': name['en-US'], 'pt-BR': name['pt-BR'] }]));
  const nutrientsWithUnit = Object.fromEntries(nutrients.map(({ id, unit, name }) => [id, { unit, 'en-US': name['en-US'], 'pt-BR': name['pt-BR'] }]));
  const { muscleGroups, equipment, logTypes } = JSON.parse(readFileSync(EXERCISES, 'utf8')) as Readonly<Record<'muscleGroups' | 'equipment' | 'logTypes', readonly Named[]>>;
  return [
    '// Generated by scripts/generate-texts.ts from the catalogs of texts, of measures, of foods, of restrictions and of exercises. Do not edit.',
    `export const TEXTS = ${JSON.stringify(texts, null, 2)} as const;`,
    '',
    `export const MEASURES: Readonly<Record<string, { readonly unit: string; readonly 'en-US': string; readonly 'pt-BR': string }>> = ${JSON.stringify(named, null, 2)};`,
    '',
    `export const PROTOCOLS: Readonly<Record<string, { readonly 'en-US': string; readonly 'pt-BR': string; readonly measures: readonly string[] }>> = ${JSON.stringify(assessments, null, 2)};`,
    '',
    '/** Measures that a food defines for itself, and the ones that every food has. */',
    `export const FOOD_KINDS: Readonly<Record<string, { readonly 'en-US': string; readonly 'pt-BR': string }>> = ${JSON.stringify(namesOf(foodSpecificKinds), null, 2)};`,
    '',
    `export const UNIVERSAL_PORTIONS: Readonly<Record<string, { readonly unit: string; readonly baseAmount: number; readonly 'en-US': string; readonly 'pt-BR': string }>> = ${JSON.stringify(portions, null, 2)};`,
    '',
    `export const RESTRICTIONS: Readonly<Record<string, { readonly 'en-US': string; readonly 'pt-BR': string }>> = ${JSON.stringify(namesOf([...diets, ...restrictions]), null, 2)};`,
    '',
    '/** What a food can be marked with. */',
    `export const FOOD_TRAITS: Readonly<Record<'allergens' | 'categories' | 'diets', Readonly<Record<string, { readonly 'en-US': string; readonly 'pt-BR': string }>>>> = ${JSON.stringify({ allergens: namesOf(allergens), categories: namesOf(categories), diets: namesOf(diets) }, null, 2)};`,
    '',
    `export const NUTRIENTS: Readonly<Record<string, { readonly unit: string; readonly 'en-US': string; readonly 'pt-BR': string }>> = ${JSON.stringify(nutrientsWithUnit, null, 2)};`,
    '',
    '/** Muscles, equipment and ways to log of an exercise. */',
    `export const EXERCISE_TRAITS: Readonly<Record<'muscles' | 'equipment' | 'logTypes', Readonly<Record<string, { readonly 'en-US': string; readonly 'pt-BR': string }>>>> = ${JSON.stringify({ muscles: namesOf(muscleGroups), equipment: namesOf(equipment), logTypes: namesOf(logTypes) }, null, 2)};`,
    '',
  ].join('\n');
};

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(OUTPUT, generate());
