// Tela BibliotecaExercicios (RF-SAU-EXERCICIO-001..006; RF-SAU-TREINO-003, -014): search and filters, choosing
// exercises for a workout ("Adicionar 2 ao Dia 3"), the swap list (same muscles first), the empty search that creates a
// family exercise, the exercise form (create, edit, delete, duplicate), the detail and the history with records.

import { ActionDock, Badge, Banner, Checkbox, Chip, Dialog, EmptyState, Field, MuscleMap, Screen, SegmentedControl, Sheet, iconButtonClass, useSnackbar } from '@mfp/ui';
import { routes, uiLocale } from '@mfp/web-navigation';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { useLibraryUseCases, useProtoState, useProtoTyped } from '../../../di/workouts-dependencies.tsx';
import { EQUIPMENT_FILTERS, MUSCLE_FILTERS, equipmentOfFilter, matchesFilters, musclesOfFilter, sharedPrimaryMuscles, type EquipmentFilterId, type MuscleFilterId } from '../../../domain/exercises.ts';
import { swapExercise, workoutInput } from '../../../domain/plan.ts';
import { EQUIPMENT, MUSCLES, compareInstants, timerModeOf, type DoneSet, type Equipment, type Exercise, type ExerciseHistoryItem, type ExerciseSummary, type Muscle, type PersonalRecord, type RecordKind } from '../../../domain/workouts.ts';
import { CREATED_RETRIES, CREATED_RETRY_MS, DumbbellIcon, ExerciseArt, FiltersIcon, LoadScreen, LoadState, PlusIcon, SearchIcon, TrashIcon, EditIcon, keys, memberParam, problemCode, useCommand, useHousehold, useMember, withParams, WorkoutsTopBar } from './library-common.tsx';
import { ExerciseVideoCard } from './ExerciseVideoCard.tsx';
import { doneSets, dot, equipment, exerciseMeta, kg, list, logType, longDate, lowerFirst, muscle, num, setsLine, shortDate } from './library-format.ts';
import { forgetNewExerciseDraft, keepNewExerciseDraft, loadNewExerciseDraft } from './new-exercise-draft.ts';
import { muscleMapLabels } from './plan-sheets.tsx';
import { loadUnitLabel, useLoadUnit } from './load-unit.ts';
import { t } from './texts.ts';

const ROOT = routes.workouts.root();
/** How many recently used exercises the library shows before a search (prototype: five). */
const RECENT_COUNT = 5;
const LIB = `${ROOT}/exercises`;

/** Where the library was opened from: adding to a workout (or a new one), or swapping one exercise of a workout. */
interface Context {
  readonly add: string | null;
  readonly day: string | null;
  readonly swap: { readonly workoutId: string; readonly index: number } | null;
  readonly ex: ReadonlyArray<string>;
  readonly name: string | null;
  /** Place in the plan of the workout being created (RN-SAU-TREINO-017), kept for its form. */
  readonly place: string | null;
  /** Name of the plan being created with it. */
  readonly plan: string | null;
}

/** The context of a prototype state: the library opened from Pernas 1 (Dia 3), or swapping Remada curvada in Puxar 1. */
function useContext_(): Context {
  const [params] = useSearchParams();
  const proto = useProtoState();
  const swap = params.get('swap') ?? (proto === 'trocar' || proto === 'trocarJaNoTreino' ? 'w-pull-1:1' : null);
  const add = params.get('add') ?? (proto && ['lista', 'ingles', 'filtro', 'filtros', 'detalhe', 'detalheVideo', 'criar'].includes(proto) ? 'w-legs-1' : null);
  return {
    add: swap ? null : add,
    day: params.get('day') ?? (proto && !params.get('add') && add ? '3' : null),
    swap: swap ? { workoutId: swap.split(':')[0]!, index: Number(swap.split(':')[1] ?? 0) } : null,
    ex: (params.get('ex') ?? '').split(',').filter(Boolean),
    name: params.get('name'),
    place: params.get('place'),
    plan: params.get('plan'),
  };
}

const contextParams = (c: Context): Record<string, string> => ({
  ...(c.add ? { add: c.add } : {}),
  ...(c.day ? { day: c.day } : {}),
  ...(c.swap ? { swap: `${c.swap.workoutId}:${c.swap.index}` } : {}),
  ...(c.ex.length ? { ex: c.ex.join(',') } : {}),
  ...(c.name ? { name: c.name } : {}),
  ...(c.place ? { place: c.place } : {}),
  ...(c.plan ? { plan: c.plan } : {}),
});

/** Back to where the library was opened: the plan's day, the new workout form, or the plan. */
function backHref(c: Context, keep: Record<string, string>): string {
  // Nothing chosen yet: there is no workout to go back to, only the plan (the name was asked in a sheet over it).
  if (c.add === 'new') return c.ex.length ? withParams(`${ROOT}/new`, { ...keep, ex: c.ex.join(','), name: c.name, place: c.place, plan: c.plan }) : withParams(ROOT, keep);
  const workoutId = c.add ?? c.swap?.workoutId;
  if (!workoutId) return withParams(ROOT, keep);
  return withParams(ROOT, { ...keep, ...(c.day ? { day: c.day } : { workout: workoutId }) });
}

export function LibraryPage() {
  const uc = useLibraryUseCases();
  const proto = useProtoState();
  const household = useHousehold();
  const [member, familyRead] = useMember(household);
  const [params, setParams] = useSearchParams();
  const latestParams = useRef(params);
  // Back in the library, the exercise that was being created is over (saved or given up).
  useEffect(() => forgetNewExerciseDraft(), []);
  useEffect(() => {
    latestParams.current = params;
  }, [params]);
  const navigate = useNavigate();
  const ctx = useContext_();
  const memberId = member?.memberId ?? '';
  const typed = useProtoTyped();
  const text = params.get('q') ?? typed;
  // The prototype states with "Costas" and "Halteres" chosen: the panel closed and open.
  const filterState = proto === 'filtro' || proto === 'filtros';
  const [filtersOpen, setFiltersOpen] = useState(proto === 'filtros');
  const filtersButton = useRef<HTMLButtonElement>(null);
  const activeChips = useRef<HTMLDivElement>(null);
  const equipFilter = ((params.get('equip') ?? (filterState ? 'dumbbells' : '')) || null) as EquipmentFilterId | null;
  const [picked, setPicked] = useState<string[]>(() => (proto === 'lista' || proto === 'ingles' ? ['one-arm-dumbbell-row', 'barbell-bent-over-row'] : filterState ? ['one-arm-dumbbell-row', 'dumbbell-pullover'] : []));
  // The exercises chosen so far, kept while the search changes: a choice does not depend on what the list shows now.
  const [pickedOnes, setPickedOnes] = useState<ReadonlyArray<ExerciseSummary>>([]);
  const [swapPick, setSwapPick] = useState<string | null>(null);
  const workout = useQuery({ queryKey: keys.workout(ctx.swap?.workoutId ?? ''), queryFn: ({ signal }) => uc.getWorkout(ctx.swap!.workoutId, { signal }), enabled: !!ctx.swap });
  const swapping = ctx.swap && workout.data ? workout.data.exercises[ctx.swap.index] : undefined;
  // Typed text is the search of the library, in its order, with the exercise being swapped too (RN-SAU-TREINO-014).
  const similarTo = text.trim() ? undefined : swapping?.exerciseId;
  const search = useQuery({
    queryKey: keys.search({ memberId, text, similarTo: similarTo ?? null, locale: uiLocale() }),
    queryFn: ({ signal }) => uc.searchExercises({ memberId, ...(text ? { text } : {}), ...(similarTo ? { similarTo } : {}), locale: uiLocale() as 'pt-BR' | 'en-US' }, { signal }),
    enabled: !!member && (!ctx.swap || !!swapping),
  });
  const source = useQuery({ queryKey: keys.exercise(swapping?.exerciseId ?? ''), queryFn: ({ signal }) => uc.getExercise(swapping!.exerciseId, { signal }), enabled: !!swapping });
  // Swapping starts on the group of the exercise being swapped ("Costas" for Remada curvada).
  const sourceGroup = source.data ? MUSCLE_FILTERS.find((f) => f.id !== 'all' && f.muscles.includes(source.data.primaryMuscles[0]!))?.id : undefined;
  const muscleFilter = (params.get('muscle') ?? (filterState ? 'back' : (sourceGroup ?? 'all'))) as MuscleFilterId;
  const save = useCommand(uc.saveExercises);
  const add = useCommand(uc.addExercises);
  const snackbar = useSnackbar();

  // A swap suggests nothing the workout already has; a typed name finds it, and it cannot be chosen (RN-SAU-TREINO-014).
  const inWorkout = useMemo(() => new Set(ctx.swap ? workout.data?.exercises.map((x) => x.exerciseId) : []), [ctx.swap, workout.data]);
  const filtered = useMemo(
    () => (search.data ?? []).filter((e) => (!!text.trim() || !inWorkout.has(e.exerciseId)) && matchesFilters(e, { muscles: musclesOfFilter(muscleFilter), equipment: equipmentOfFilter(equipFilter) })),
    [search.data, text, muscleFilter, equipFilter, inWorkout],
  );
  const browsing = !text && muscleFilter === 'all' && !equipFilter && !ctx.swap;
  const recent = browsing ? [...filtered].filter((e) => e.lastUsedAt).sort((a, b) => compareInstants(b.lastUsedAt!, a.lastUsedAt!)).slice(0, RECENT_COUNT) : [];
  // Swapping without a search shows the suggestions: the exercises sharing a primary muscle, in the order of
  // RN-SAU-TREINO-014 (the search already sorts them), at most five.
  const suggestions = ctx.swap && !text && source.data ? filtered.filter((e) => sharedPrimaryMuscles(e, source.data) > 0).slice(0, RECENT_COUNT) : null;
  // In the order they were chosen; one chosen by a prototype state comes from the list on screen.
  const chosen = picked.map((id) => pickedOnes.find((e) => e.exerciseId === id) ?? (search.data ?? []).find((e) => e.exerciseId === id)).filter((e): e is ExerciseSummary => !!e);
  // Adding: the chosen ones stay on top, as in the prototype, Android and iOS, even when the search no longer finds them.
  const listed = recent.length ? recent : (suggestions ?? filtered);
  const shown = ctx.add && !ctx.swap ? [...chosen, ...listed.filter((e) => !picked.includes(e.exerciseId))] : listed;

  if (!household.data || !member) return <LoadScreen of={[familyRead]} overline={t.health.overlineWorkouts} title={ctx.swap ? t.exercises.swapTitle : t.exercises.title} back={backHref(ctx, {})} />;
  const hh = household.data;
  const keep = memberParam(hh, member);
  const setParam = (k: string, v: string | null) => {
    // From the last address written, not the one of the last render: two changes in a row both count.
    const next = new URLSearchParams(latestParams.current);
    if (v === null) next.delete(k);
    else next.set(k, v);
    latestParams.current = next;
    setParams(next, { replace: true });
  };
  const toggle = (e: ExerciseSummary) => {
    setPicked((p) => (p.includes(e.exerciseId) ? p.filter((x) => x !== e.exerciseId) : [...p, e.exerciseId]));
    setPickedOnes((p) => (p.some((x) => x.exerciseId === e.exerciseId) ? p.filter((x) => x.exerciseId !== e.exerciseId) : [...p, e]));
  };
  const notSaved = () => snackbar({ text: t.workouts.saveFailed, tone: 'error' });
  const confirmAdd = async () => {
    if (!ctx.add || chosen.length === 0) return;
    if (ctx.add === 'new') {
      navigate(withParams(`${ROOT}/new`, { ...keep, ex: [...ctx.ex, ...chosen.map((e) => e.exerciseId)].join(','), name: ctx.name, place: ctx.place, plan: ctx.plan }));
      return;
    }
    await add.mutateAsync([ctx.add, chosen]);
    navigate(backHref(ctx, keep));
  };
  // Swap: one choice (radio) confirmed by "Trocar", only while the person sees it: a filter may have left it out.
  // The prototype state starts on the first suggestion.
  const swapChoice = listed.find((e) => e.exerciseId === (swapPick ?? (proto === 'trocar' ? 'seated-cable-row' : undefined)));
  const pickSwap = async (x: ExerciseSummary) => {
    if (!workout.data || !ctx.swap) return;
    const next = workout.data.exercises.map((e, i) => (i === ctx.swap!.index ? swapExercise(e, x) : e));
    await save.mutateAsync([workout.data, next]);
    navigate(backHref(ctx, keep));
  };
  const dayName = ctx.day ? t.workouts.dayN(Number(ctx.day)) : null;
  const detailHref = (id: string) => withParams(`${LIB}/${id}`, { ...keep, ...contextParams(ctx) });
  // `exercise`, not `name`: `name` is the workout being created, which gets it back when the form is saved.
  const createHref = withParams(`${LIB}/new`, { ...keep, ...contextParams(ctx), ...(text ? { exercise: text } : {}) });
  // The filters chosen, as the chips below the search show them (RF-SAU-EXERCICIO-001 C07).
  const active: ReadonlyArray<{ readonly param: 'muscle' | 'equip'; readonly label: string }> = [
    ...(muscleFilter === 'all' ? [] : [{ param: 'muscle' as const, label: muscleFilterName(muscleFilter) }]),
    ...(equipFilter ? [{ param: 'equip' as const, label: equipmentFilterName(equipFilter) }] : []),
  ];
  // 'all' and '' are written, not left out: without the parameter a swap goes back to the group of its exercise.
  const clearFilter = (param: 'muscle' | 'equip') => setParam(param, param === 'muscle' ? 'all' : '');
  /** The focus goes to the filter that took its place or, without any left, to "Filtros" (Chip, removable). */
  const removeFilter = (filter: { readonly param: 'muscle' | 'equip' }, index: number) => {
    const others = [...(activeChips.current?.querySelectorAll('button') ?? [])].filter((_, i) => i !== index);
    (others[index] ?? others[index - 1] ?? filtersButton.current)?.focus();
    clearFilter(filter.param);
  };
  // The empty search has its own "Criar exercício da família"; a swap only chooses among what exists.
  const showCreate = !ctx.swap && !(search.data && shown.length === 0);
  void snackbar;

  return (
    <Screen className="tp-screen"
      centered
      gap={4}
      aria-labelledby="bl-title"
      topBar={<WorkoutsTopBar overline={swapping && workout.data ? dot(swapping.exerciseName, workout.data.name) : ctx.add === 'new' && ctx.name ? ctx.name : t.health.overlineWorkouts} title={<span id="bl-title">{ctx.swap ? t.exercises.swapTitle : t.exercises.title}</span>} back={backHref(ctx, keep)} />}
      dock={
        ctx.add ? (
          <ActionDock aria-label={t.common.mainAction} role="group">
            <div className="tp-dock">
              <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" disabled={chosen.length === 0} onClick={() => void confirmAdd().catch(notSaved)}>
                {dayName ? t.exercises.addCountToDay(chosen.length, dayName) : t.exercises.addCount(chosen.length)}
              </button>
            </div>
          </ActionDock>
        ) : ctx.swap && !(shown.length && shown.every((e) => inWorkout.has(e.exerciseId))) ? (
          <ActionDock aria-label={t.common.mainAction} role="group">
            <div className="tp-dock">
              <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" disabled={!swapChoice} onClick={() => swapChoice && void pickSwap(swapChoice)}>
                {t.workouts.swap}
              </button>
            </div>
          </ActionDock>
        ) : undefined
      }
    >
      <div className="mfp-field mfp-field--leading">
        <label className="mfp-visually-hidden" htmlFor="bl-q">
          {t.exercises.searchLabel}
        </label>
        <div className="mfp-field__control">
          <span className="mfp-field__leading">
            <SearchIcon />
          </span>
          <input className="mfp-field__input" id="bl-q" type="search" value={text} placeholder={t.exercises.searchPlaceholder} onChange={(e) => setParam('q', e.target.value || null)} />
        </div>
      </div>
      <div className="bl-tools">
        <button ref={filtersButton} type="button" className="mfp-button mfp-button--outline mfp-button--sm" aria-haspopup="dialog" aria-label={filtersLabel(active.length)} onClick={() => setFiltersOpen(true)}>
          <FiltersIcon className="mfp-button__icon" />
          {t.exercises.filters}
          {active.length ? (
            <Badge tone="module-saude" className="bl-count" aria-hidden="true">
              {active.length}
            </Badge>
          ) : null}
        </button>
        {showCreate ? (
          <Link to={createHref} className="mfp-button mfp-button--text mfp-button--sm" aria-describedby="bl-create-hint">
            <PlusIcon className="mfp-button__icon" />
            {t.exercises.createFamily}
          </Link>
        ) : null}
      </div>
      {showCreate ? (
        <p className="bl-tools__hint" id="bl-create-hint">
          {t.exercises.createHint}
        </p>
      ) : null}
      {active.length ? (
        <div className="bl-chips" role="group" aria-label={t.exercises.activeFilters} ref={activeChips}>
          {active.map((f, i) => (
            <Chip key={f.param} removable aria-label={t.exercises.removeFilter(f.label)} onRemove={() => removeFilter(f, i)}>
              {f.label}
            </Chip>
          ))}
        </div>
      ) : null}
      {ctx.swap && source.data && !text ? (
        <p className="mfp-text-overline mfp-text-secondary" style={{ margin: 0 }}>
          {t.exercises.sameMuscles(list(source.data.primaryMuscles.map((m) => lowerFirst(muscle(m)))))}
        </p>
      ) : null}
      {recent.length || (!ctx.swap && text && shown[0]?.lastUsedAt) ? (
        <p className="mfp-text-overline mfp-text-secondary" style={{ margin: 0 }}>
          {t.exercises.recent}
        </p>
      ) : null}
      {search.isPending && !search.data ? <LoadState of={[search]} /> : null}
      {search.data && shown.length === 0 ? (
        <EmptyState
          tone="saude"
          illustration={<DumbbellIcon />}
          title={t.exercises.emptyTitle}
          body={t.exercises.emptyBody(text)}
          actions={
            <Link to={createHref} className="mfp-button mfp-button--primary">
              {t.exercises.createFamily}
            </Link>
          }
        />
      ) : null}
      {shown.length ? (
        <ul className="mfp-list mfp-list--divided" aria-label={t.exercises.title}>
          {shown.map((e) => (
            <li key={e.exerciseId}>
              <div className="mfp-list-item">
                <span className="mfp-list-item__leading">
                  {/* An icon by equipment until the catalog has illustrations (r11). */}
                  <ExerciseArt equipment={e.equipment} className="bl-art" />
                </span>
                {inWorkout.has(e.exerciseId) ? (
                  // One of the choices, as the others, that a screen reader says is not available.
                  <span className="mfp-list-item__content" role="radio" aria-checked="false" aria-disabled="true">
                    <span className="mfp-list-item__title mfp-text-secondary">{e.name}</span>
                    <span className="mfp-list-item__meta">{t.session.alreadyInWorkout}</span>
                  </span>
                ) : ctx.swap ? (
                  <label className="mfp-list-item__content bl-pick" htmlFor={`bl-swap-${e.exerciseId}`} style={{ cursor: 'pointer' }}>
                    <span className="mfp-list-item__title">{e.name}</span>
                    <span className="mfp-list-item__meta">{exerciseMeta(e, { perSide: true })}</span>
                  </label>
                ) : (
                  <Link className="mfp-list-item__content" to={detailHref(e.exerciseId)} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <span className="mfp-list-item__title">{e.name}</span>
                    <span className="mfp-list-item__meta">{exerciseMeta(e, { perSide: true })}</span>
                  </Link>
                )}
                <span className="mfp-list-item__trailing" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  {e.origin === 'family' ? <Badge tone="module-saude">{t.exercises.familyBadge}</Badge> : null}
                  {ctx.swap && !inWorkout.has(e.exerciseId) ? <Checkbox className="bl-check bl-radio" label="" id={`bl-swap-${e.exerciseId}`} type="radio" name="bl-swap" aria-label={t.exercises.select(e.name)} checked={swapChoice?.exerciseId === e.exerciseId} onChange={() => setSwapPick(e.exerciseId)} /> : null}
                  {ctx.add ? <Checkbox className="bl-check" label="" aria-label={t.exercises.select(e.name)} checked={picked.includes(e.exerciseId)} onChange={() => toggle(e)} /> : null}
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {/* Each choice applies at once, so closing has nothing to discard. */}
      <Sheet open={filtersOpen} title={t.exercises.filters} onClose={() => setFiltersOpen(false)} closeLabel={t.common.close} unsaved={false}>
        <div className="bl-panel">
          <div>
            <p className="mfp-field__label bl-panel__label">{t.exercises.filterMuscle}</p>
            <div className="bl-chips" role="group" aria-label={t.exercises.filterMuscleLabel}>
              {MUSCLE_FILTERS.map((f) => (
                <Chip key={f.id} selected={muscleFilter === f.id} onClick={() => setParam('muscle', muscleFilter === f.id ? 'all' : f.id)}>
                  {muscleFilterName(f.id)}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mfp-field__label bl-panel__label">{t.exercises.equipment}</p>
            <div className="bl-chips" role="group" aria-label={t.exercises.filterEquipmentLabel}>
              {EQUIPMENT_FILTERS.map((f) => (
                <Chip key={f.id} selected={equipFilter === f.id} onClick={() => (equipFilter === f.id ? clearFilter('equip') : setParam('equip', f.id))}>
                  {equipmentFilterName(f.id)}
                </Chip>
              ))}
            </div>
          </div>
          <div className="bl-panel__actions">
            <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" onClick={() => setFiltersOpen(false)}>
              {listed.length === 1 ? t.exercises.showCountOne(1) : t.exercises.showCount(listed.length)}
            </button>
            <button
              type="button"
              className="mfp-button mfp-button--text"
              onClick={() => {
                clearFilter('muscle');
                clearFilter('equip');
              }}
            >
              {t.exercises.clearFilters}
            </button>
          </div>
        </div>
      </Sheet>
    </Screen>
  );
}

const filtersLabel = (count: number): string => (count === 0 ? t.exercises.filters : count === 1 ? t.exercises.filtersActiveOne(count) : t.exercises.filtersActive(count));

const equipmentFilterName = (id: EquipmentFilterId): string => (id === 'dumbbells' ? t.exercises.filterDumbbells : equipment(equipmentOfFilter(id)[0]!));

const muscleFilterName = (id: MuscleFilterId): string =>
  id === 'all' ? t.exercises.filterAll : id === 'legs' ? t.exercises.filterLegs : id === 'arms' ? t.exercises.filterArms : muscle(id as Muscle);

/* ---------------------------------------------------------------------------------- exercise form */

const FORM_MUSCLES: ReadonlyArray<Muscle> = ['glutes', 'quadriceps', 'hamstrings', 'calves'];
const FORM_EQUIPMENT: ReadonlyArray<Equipment> = ['other', 'dumbbell_pair', 'dumbbell_single', 'barbell', 'machine', 'bodyweight', 'cable', 'kettlebell', 'band'];
/** "Como registrar": the log type and, by time, how it is counted (RN-SAU-EXERCICIO-010). */
type LogChoice = Pick<ExerciseSummary, 'logType' | 'timerMode'>;
const FORM_LOG: Readonly<Record<string, LogChoice>> = {
  weight_reps: { logType: 'weight_reps' },
  reps: { logType: 'reps' },
  countdown: { logType: 'duration', timerMode: 'countdown' },
  stopwatch: { logType: 'duration', timerMode: 'stopwatch' },
  distance_duration: { logType: 'distance_duration', timerMode: 'stopwatch' },
};
const logChoiceOf = (e: LogChoice): string => (e.logType === 'duration' ? timerModeOf(e)! : e.logType);
/** What the choice means, under the field (the times only). */
const logHint = (choice: string | null): string | null => (choice === 'countdown' ? t.exercises.logTypeCountdownHint : choice === 'stopwatch' ? t.exercises.logTypeStopwatchHint : null);

/** Novo exercício da família (RF-SAU-EXERCICIO-003), editar e excluir (-004), duplicar um exercício base (-004 C03). */
export function ExerciseCreatePage() {
  const uc = useLibraryUseCases();
  const proto = useProtoState();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const household = useHousehold();
  const [member, familyRead] = useMember(household);
  const ctx = useContext_();
  const editId = params.get('edit');
  const fromId = params.get('from');
  const baseId = editId ?? fromId;
  const base = useQuery({ queryKey: keys.exercise(baseId ?? ''), queryFn: ({ signal }) => uc.getExercise(baseId!, { signal }), enabled: !!baseId });
  const inUse = useQuery({ queryKey: [...keys.exercise(editId ?? ''), 'uses'], queryFn: ({ signal }) => uc.countWorkoutsUsing(editId!, { signal }), enabled: !!editId });
  const [name, setName] = useState(params.get('exercise') ?? (proto === 'criar' ? 'Subida no caixote com mochila' : proto === 'criarTempo' ? 'Cadeirinha na parede' : ''));
  const [primary, setPrimary] = useState<Muscle[]>(proto === 'criar' || proto === 'criarTempo' ? ['glutes', 'quadriceps'] : []);
  const [equip, setEquip] = useState<Equipment>('other');
  const [log, setLog] = useState<string | null>(proto === 'criar' ? 'weight_reps' : proto === 'criarTempo' ? 'countdown' : null);
  const [more, setMore] = useState(false);
  const [errors, setErrors] = useState<{ name?: boolean; log?: boolean }>({});
  const [confirm, setConfirm] = useState(false);
  /** Waiting for the count to open the confirmation: how many of its reads had failed at the tap, or null. */
  const [asked, setAsked] = useState<number | null>(null);
  const snackbar = useSnackbar();
  const [loaded, setLoaded] = useState(false);
  const create = useCommand(uc.createExercise);
  const made = useRef<{ readonly content: string; readonly exerciseId: string } | null>(null);
  const update = useCommand(uc.updateExercise);
  const remove = useCommand(uc.deleteExercise);
  const add = useCommand(uc.addExercises);

  useEffect(() => {
    if (base.data && !loaded) {
      setLoaded(true);
      setName(base.data.name);
      setPrimary([...base.data.primaryMuscles]);
      setEquip(base.data.equipment);
      setLog(logChoiceOf(base.data));
    }
  }, [base.data, loaded]);

  // The draft of whoever is creating it: read once, over the exercise it started from, and kept from then on.
  const draftOf = editId || proto || (fromId && !loaded) ? null : (household.data?.viewerMemberId ?? null);
  const [draftRead, setDraftRead] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!draftOf || saved) return;
    if (draftRead === draftOf) return keepNewExerciseDraft(draftOf, fromId, { name, primary, equipment: equip, log });
    const kept = loadNewExerciseDraft(draftOf, fromId);
    if (kept) {
      setName(kept.name);
      setPrimary([...kept.primary]);
      setEquip(kept.equipment);
      setLog(kept.log);
    }
    setDraftRead(draftOf);
  }, [draftOf, draftRead, saved, fromId, name, primary, equip, log]);

  // The confirmation waits for the count of workouts that use it: it must not say "em nenhum treino" from an old count.
  // The tap is kept meanwhile, because the count is read again several times after a command (`settle`, DIV-2016).
  // Without a count there is no confirmation: "em nenhum treino" would be a guess (DIV-2018).
  const { isFetching: counting, isPaused: offline, isError: countFailed, errorUpdateCount: failures } = inUse;
  useEffect(() => {
    if (asked === null || counting) return;
    // The new read, asked for at the tap, has not started yet.
    if (countFailed && !offline && failures === asked) return;
    setAsked(null);
    if (countFailed || offline) snackbar({ text: t.common.loadError, tone: 'error' });
    else setConfirm(true);
  }, [asked, counting, offline, countFailed, failures, snackbar]);
  const askDelete = () => {
    setAsked(countFailed ? failures : -1);
    if (countFailed) void inUse.refetch();
  };

  if (!household.data || !member) return <LoadScreen of={[familyRead]} overline={t.health.overlineWorkouts} title={editId ? t.exercises.editTitle : t.exercises.createTitle} back={LIB} />;
  const keep = memberParam(household.data, member);
  const muscles = more ? MUSCLES.filter((m) => m !== 'full_body') : [...new Set([...FORM_MUSCLES, ...primary])];
  const notSaved = () => snackbar({ text: t.workouts.saveFailed, tone: 'error' });
  const submit = async () => {
    const bad = { name: name.trim().length < 1 || name.trim().length > 80, log: !log };
    setErrors(bad);
    if (bad.name || bad.log || !log) return;
    const input = { name: name.trim(), primaryMuscles: primary, secondaryMuscles: editId ? (base.data?.secondaryMuscles ?? []) : fromId ? (base.data?.secondaryMuscles ?? []) : [], equipment: equip, ...FORM_LOG[log]!, ...(fromId ? { duplicatedFrom: fromId } : {}) };
    if (editId) {
      await update.mutateAsync([editId, input]);
      navigate(withParams(`${LIB}/${editId}`, { ...keep, ...contextParams(ctx) }));
      return;
    }
    // Made by a try whose "Adicionar ao treino" failed: only what is missing goes again (DIV-2084).
    const content = JSON.stringify(input);
    const exerciseId = made.current?.content === content ? made.current.exerciseId : (await create.mutateAsync([input])).exerciseId;
    made.current = { content, exerciseId };
    setSaved(true);
    forgetNewExerciseDraft();
    const summary: ExerciseSummary = { exerciseId, origin: 'family', name: input.name, primaryMuscles: primary, equipment: equip, ...FORM_LOG[log]! };
    if (ctx.add === 'new') navigate(withParams(`${ROOT}/new`, { ...keep, ex: [...ctx.ex, exerciseId].join(','), name: ctx.name, place: ctx.place, plan: ctx.plan }));
    else if (ctx.add) {
      await add.mutateAsync([ctx.add, [summary]]);
      navigate(backHref(ctx, keep));
    } else navigate(withParams(`${LIB}/${exerciseId}`, keep), { state: { created: true } });
  };
  const uses = inUse.data ?? 0;
  const hint = logHint(log);
  return (
    <Screen className="tp-screen"
      form
      gap={4}
      aria-labelledby="ex-title"
      topBar={<WorkoutsTopBar overline={t.health.overlineWorkouts} title={<span id="ex-title">{editId ? t.exercises.editTitle : t.exercises.createTitle}</span>} back={withParams(editId ? `${LIB}/${editId}` : LIB, { ...keep, ...contextParams(ctx) })} />}
      dock={
        confirm ? undefined : (
          <ActionDock aria-label={t.common.mainAction} role="group">
            <div className="tp-dock">
              <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" onClick={() => void submit().catch(notSaved)}>
                {ctx.add && !editId ? t.exercises.saveAndAdd : t.common.save}
              </button>
            </div>
          </ActionDock>
        )
      }
    >
      <div className="proto-form-col bl-form">
        <Field label={t.common.name} value={name} onChange={(e) => setName(e.target.value)} {...(errors.name ? { error: t.exercises.nameInvalid } : {})} />
        <div>
          <p className="mfp-field__label" style={{ margin: '0 0 8px' }} id="ex-muscle">
            {t.exercises.primaryMuscle}
          </p>
          <div className="bl-chips" role="group" aria-labelledby="ex-muscle">
            {muscles.map((m) => (
              <Chip key={m} selected={primary.includes(m)} onClick={() => setPrimary((p) => (p.includes(m) ? p.filter((x) => x !== m) : [...p, m]))}>
                {muscle(m)}
              </Chip>
            ))}
            {more ? null : (
              <Chip mode="action" onClick={() => setMore(true)}>
                {t.exercises.moreMuscles}
              </Chip>
            )}
          </div>
        </div>
        <div className="mfp-field">
          <label className="mfp-field__label" htmlFor="ex-eq">
            {t.exercises.equipment}
          </label>
          <select className="mfp-field__input bl-select" id="ex-eq" value={equip} onChange={(e) => setEquip(e.target.value as Equipment)}>
            {FORM_EQUIPMENT.filter((x) => EQUIPMENT.includes(x)).map((x) => (
              <option key={x} value={x}>
                {equipment(x)}
              </option>
            ))}
          </select>
        </div>
        <div className="mfp-field">
          <label className="mfp-field__label" htmlFor="ex-log">
            {t.exercises.howToLog}
          </label>
          {/* A choice field with the log types (r11) and, by time, the two modes (r35); empty until the person picks one. */}
          <select className="mfp-field__input bl-select" id="ex-log" value={log ?? ''} aria-invalid={errors.log ? true : undefined} aria-describedby={hint ? 'ex-log-hint' : undefined} onChange={(e) => setLog(e.target.value || null)}>
            {log ? null : <option value="" disabled />}
            {Object.entries(FORM_LOG).map(([id, choice]) => (
              <option key={id} value={id}>
                {logType(choice)}
              </option>
            ))}
          </select>
          {hint ? (
            <p className="mfp-field__help" id="ex-log-hint">
              {hint}
            </p>
          ) : null}
          {errors.log ? (
            <p className="mfp-field__error" role="alert" style={{ display: 'flex', margin: '6px 0 0' }}>
              {t.exercises.logTypeRequired}
            </p>
          ) : null}
        </div>
        <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
          {t.exercises.createHelp}
        </p>
        {editId ? (
          <button type="button" className="mfp-button mfp-button--text tp-danger" aria-busy={asked !== null || undefined} onClick={askDelete}>
            <TrashIcon />
            {t.common.delete}
          </button>
        ) : null}
      </div>
      <Dialog
        open={confirm}
        title={t.exercises.deleteTitle(base.data?.name ?? name)}
        body={uses === 0 ? t.exercises.deleteBodyUnused : uses === 1 ? t.exercises.deleteBodyOne(uses) : t.exercises.deleteBody(uses)}
        onClose={() => setConfirm(false)}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={() => setConfirm(false)}>
              {t.common.cancel}
            </button>
            <button
              type="button"
              className="mfp-button mfp-button--danger"
              onClick={async () => {
                setConfirm(false);
                try {
                  await remove.mutateAsync([editId!]);
                } catch (e) {
                  // The workout would be left without exercises: it is edited or deleted first (RF-SAU-EXERCICIO-004 C04).
                  if (problemCode(e) === 'exercise-is-only-exercise-of-workout') snackbar({ text: t.exercises.deleteOnlyExercise(base.data?.name ?? name), tone: 'error' });
                  else notSaved();
                  return;
                }
                navigate(withParams(LIB, keep));
              }}
            >
              {t.common.delete}
            </button>
          </>
        }
      />
    </Screen>
  );
}

/* ---------------------------------------------------------------------------------------- detail */

/**
 * Opened from the session, "back" returns to it: `?back=session`, or `session:<workoutId>:<n>` from a workout still not
 * started, which is not saved anywhere and opens again by its address (RF-SAU-EXECUCAO-001 C05).
 */
function useSessionBack(): { readonly back: string; readonly params: Record<string, string> } | null {
  const back = useSearchParams()[0].get('back');
  const [from, workout, exercise] = (back ?? '').split(':');
  if (back === null || from !== 'session') return null;
  return { back, params: workout && exercise ? { workout, exercise } : {} };
}

const heroLabel = () => t.exercises.illustrationLabel;

/** Detalhe do exercício (RF-SAU-EXERCICIO-002): illustration, facts, muscles, steps, the disclaimer and the last time. */
export function ExerciseDetailPage() {
  // Loads in the unit of whoever uses the app; re-renders when it changes (RN-SAU-EXECUCAO-016).
  useLoadUnit();
  const uc = useLibraryUseCases();
  const { exerciseId = '' } = useParams();
  const household = useHousehold();
  const [member, familyRead] = useMember(household);
  const ctx = useContext_();
  const navigate = useNavigate();
  // Arriving from "Salvar" of a new exercise: the read model may not have it yet, so "not found" is asked again for a
  // moment instead of shown (E2E journey 05 against dev, 2026-12-14: the exercise just created opened with an error).
  const created = (useLocation().state as { created?: boolean } | null)?.created === true;
  // Opened from the name of the exercise in the session: "back" returns to it (RF-SAU-EXECUCAO-005 C08).
  const toSession = useSessionBack();
  const exercise = useQuery({
    queryKey: keys.exercise(exerciseId),
    queryFn: ({ signal }) => uc.getExercise(exerciseId, { signal }),
    ...(created ? { retry: CREATED_RETRIES, retryDelay: CREATED_RETRY_MS } : {}),
  });
  const history = useQuery({ queryKey: keys.history(member?.memberId ?? '', exerciseId), queryFn: ({ signal }) => uc.exerciseHistory(member!.memberId, exerciseId, { signal }), enabled: !!member });
  const add = useCommand(uc.addExercises);
  const snackbar = useSnackbar();
  if (!household.data || !member || !exercise.data) return <LoadScreen of={[familyRead, exercise]} overline={t.health.overlineWorkouts} title={t.exercises.title} back={LIB} />;
  const keep = memberParam(household.data, member);
  const x: Exercise = exercise.data;
  const last = history.data?.last ?? null;
  const family = x.origin === 'family';
  const notSaved = () => snackbar({ text: t.workouts.saveFailed, tone: 'error' });
  const addToWorkout = async () => {
    if (!ctx.add) return;
    if (ctx.add === 'new') {
      navigate(withParams(`${ROOT}/new`, { ...keep, ex: [...ctx.ex, x.exerciseId].join(','), name: ctx.name, place: ctx.place, plan: ctx.plan }));
      return;
    }
    await add.mutateAsync([ctx.add, [x]]);
    navigate(backHref(ctx, keep));
  };
  return (
    <Screen className="tp-screen"
      centered
      gap={4}
      aria-labelledby="ex-title"
      topBar={
        <WorkoutsTopBar
          overline={t.health.overlineWorkouts}
          title={<span id="ex-title">{x.name}</span>}
          back={toSession ? withParams(`${ROOT}/session`, { ...keep, ...toSession.params }) : withParams(LIB, { ...keep, ...contextParams(ctx) })}
          actions={
            family ? (
              <Link to={withParams(`${LIB}/new`, { ...keep, edit: x.exerciseId })} className={iconButtonClass()} aria-label={t.exercises.editTitle}>
                <EditIcon />
              </Link>
            ) : undefined
          }
        />
      }
      dock={
        ctx.add ? (
          <ActionDock aria-label={t.common.mainAction} role="group">
            <div className="tp-dock">
              <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" onClick={() => void addToWorkout().catch(notSaved)}>
                {t.exercises.addToWorkout}
              </button>
            </div>
          </ActionDock>
        ) : undefined
      }
    >
      <div className="bl-split">
        <div className="bl-col">
          <div className="bl-hero" role="img" aria-label={heroLabel()}>
            <DumbbellIcon />
          </div>
          <ExerciseVideoCard exercise={x} household={household.data} />
          <dl className="bl-facts">
            <dt>{t.exercises.equipment}</dt>
            <dd>{x.equipment === 'dumbbell_pair' ? t.exercises.equipmentPerDumbbell(equipment(x.equipment)) : equipment(x.equipment)}</dd>
            <dt>{t.exercises.logType}</dt>
            <dd>{logType(x)}</dd>
            <dt>{t.exercises.origin}</dt>
            <dd>{family ? t.exercises.originFamily : t.exercises.originLibrary}</dd>
          </dl>
          {family ? null : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Link to={withParams(`${LIB}/new`, { ...keep, from: x.exerciseId })} className="mfp-button mfp-button--outline">
                {t.exercises.duplicate}
              </Link>
              <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
                {t.exercises.duplicateHelp}
              </p>
            </div>
          )}
          {last ? (
            <section className="mfp-card" aria-labelledby="ls-t">
              <h2 className="mfp-card__title" id="ls-t">
                {t.exercises.lastTime}
              </h2>
              <p className="mfp-text-body-sm" style={{ margin: '6px 0 0' }}>
                {dot(longDate(last.performedAt), setsLine(last.sets, x.equipment))}
              </p>
              {last.estimatedOneRepMaxKg !== null ? (
                <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: '2px 0 0' }}>
                  {t.exercises.estimated1rm(kg(Math.round(last.estimatedOneRepMaxKg * 2) / 2))}
                </p>
              ) : null}
              <Link className="mfp-button mfp-button--outline mfp-button--sm" style={{ marginTop: 10 }} to={withParams(`${LIB}/${x.exerciseId}/history`, { ...keep, ...(toSession ? { back: toSession.back } : {}) })}>
                {t.exercises.viewHistoryRecords}
              </Link>
            </section>
          ) : null}
        </div>
        <div className="bl-col">
          <section className="mfp-card" aria-labelledby="mu-t">
            <h2 className="mfp-card__title" id="mu-t">
              {t.exercises.muscles}
            </h2>
            <MuscleMap style={{ marginTop: 12 }} primary={x.primaryMuscles} secondary={x.secondaryMuscles} {...muscleMapLabels(x.primaryMuscles, x.secondaryMuscles)} />
          </section>
          {x.steps?.length ? (
            <section aria-labelledby="pa-t">
              <h2 className="mfp-text-title" id="pa-t" style={{ margin: '0 0 8px' }}>
                {t.exercises.howTo}
              </h2>
              <ol className="bl-steps">
                {x.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </section>
          ) : null}
          <Banner>{t.exercises.disclaimer}</Banner>
        </div>
      </div>
    </Screen>
  );
}

/* --------------------------------------------------------------------------------------- history */

type Metric = '1rm' | 'heaviest' | 'volume';
const RECORD_OF: Record<Metric, RecordKind> = { '1rm': 'max_estimated_1rm', heaviest: 'max_load', volume: 'max_session_volume' };

const metricValue = (h: ExerciseHistoryItem, m: Metric): number | null =>
  m === '1rm' ? (h.estimatedOneRepMaxKg === null ? null : Math.round(h.estimatedOneRepMaxKg * 2) / 2) : m === 'volume' ? h.volumeKg : Math.max(0, ...h.sets.map((s) => s.loadKg ?? 0)) || null;

/** Histórico do exercício (RF-SAU-EXERCICIO-005) e recordes (-006), of any member the viewer may see. */
export function ExerciseHistoryPage() {
  // Loads in the unit of whoever uses the app; re-renders when it changes (RN-SAU-EXECUCAO-016).
  useLoadUnit();
  const toSession = useSessionBack();
  const uc = useLibraryUseCases();
  const { exerciseId = '' } = useParams();
  const household = useHousehold();
  const [member, familyRead] = useMember(household);
  const [metric, setMetric] = useState<Metric>('1rm');
  const data = useQuery({ queryKey: keys.history(member?.memberId ?? '', exerciseId), queryFn: ({ signal }) => uc.exerciseHistory(member!.memberId, exerciseId, { signal }), enabled: !!member });
  if (!household.data || !member || !data.data) return <LoadScreen of={[familyRead, data]} overline={t.health.overlineWorkouts} title={t.exercises.title} back={LIB} />;
  const hh = household.data;
  const keep = memberParam(hh, member);
  const { exercise, history, records } = data.data;
  const pair = exercise.equipment === 'dumbbell_pair';
  const who = member.memberId === hh.viewerMemberId ? t.health.youLower : member.displayName;
  const record = (kind: RecordKind) => records.find((r) => r.kind === kind);
  return (
    <Screen className="tp-screen"
      centered
      gap={4}
      aria-labelledby="hi-title"
      topBar={<WorkoutsTopBar overline={t.exercises.historyOverline(who)} title={<span id="hi-title">{exercise.name}</span>} back={withParams(`${LIB}/${exercise.exerciseId}`, { ...keep, ...(toSession ? { back: toSession.back } : {}) })} />}
    >
      {history.length ? (
        <>
          <SegmentedControl
            className="tp-tabs"
            label={t.exercises.chartMetricLabel}
            value={metric}
            onChange={setMetric}
            items={[
              { id: '1rm', label: t.exercises.metric1rm },
              { id: 'heaviest', label: t.exercises.metricHeaviest },
              { id: 'volume', label: t.exercises.metricVolume },
            ]}
          />
          <HistoryChart history={history} metric={metric} recordSession={record(RECORD_OF[metric])?.sessionId ?? null} />
          {records.length ? (
            <>
              <h2 className="mfp-text-title" style={{ margin: 0 }}>
                {t.exercises.records}
              </h2>
              <dl className="bl-recs">{records.map((r) => <RecordCard key={r.kind} record={r} pair={pair} />)}</dl>
            </>
          ) : null}
          <h2 className="mfp-text-title" style={{ margin: 0 }}>
            {t.exercises.sessions}
          </h2>
          <ul className="mfp-list mfp-list--divided" aria-label={t.exercises.sessions}>
            {history.map((h, i) => (
              <li key={h.sessionId}>
                <div className="mfp-list-item">
                  <span className="mfp-list-item__content">
                    <span className="mfp-list-item__title">{dot(longDate(h.performedAt), h.workoutName ?? t.workouts.freeWorkout)}</span>
                    {/* The unit is said once, on the most recent session (prototype). */}
                    <span className="mfp-list-item__meta">{dot(pair && i === 0 ? `${doneSets(h.sets)} ${t.exercises.unitPerDumbbell(loadUnitLabel())}` : doneSets(h.sets), h.note ? t.health.noteRef(h.note) : null)}</span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <EmptyState tone="saude" illustration={<DumbbellIcon />} title={t.exercises.sessions} />
      )}
    </Screen>
  );
}

function RecordCard(props: { readonly record: PersonalRecord; readonly pair: boolean }) {
  const r = props.record;
  const date = shortDate(r.achievedAt);
  const label = r.kind === 'max_load' ? t.exercises.metricHeaviest : r.kind === 'max_estimated_1rm' ? t.exercises.metric1rm : r.kind === 'max_reps' ? t.exercises.recordMostReps : t.exercises.recordVolume;
  const value = r.unit === 'reps' ? num(r.value) : kg(r.value);
  const detail =
    r.kind === 'max_load'
      ? props.pair
        ? dot(t.health.perDumbbell, date)
        : date
      : r.kind === 'max_estimated_1rm' && r.detail?.loadKg !== undefined && r.detail.reps !== undefined
        ? dot(t.health.setWeightReps(kg(r.detail.loadKg), num(r.detail.reps)), date)
        : r.kind === 'max_reps' && r.detail?.loadKg !== undefined
          ? dot(t.exercises.recordWithWeight(kg(r.detail.loadKg)), date)
          : r.kind === 'max_session_volume'
            ? dot(t.exercises.recordInSession, date)
            : date;
  return (
    <div className="bl-rec">
      <dt>{label}</dt>
      <dd>{value}</dd>
      <small>{detail}</small>
    </div>
  );
}

/** Line of the metric per session, oldest first; the record session is marked (prototype `bl-chart`). */
function HistoryChart(props: { readonly history: ReadonlyArray<ExerciseHistoryItem>; readonly metric: Metric; readonly recordSession: string | null }) {
  const points = [...props.history]
    .sort((a, b) => compareInstants(a.performedAt, b.performedAt))
    .map((h) => ({ h, v: metricValue(h, props.metric) }))
    .filter((p): p is { h: ExerciseHistoryItem; v: number } => p.v !== null);
  if (!points.length) return null;
  const values = points.map((p) => p.v);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const x = (i: number) => (points.length === 1 ? 160 : 10 + (i * 300) / (points.length - 1));
  const y = (v: number) => (max === min ? 80 : 130 - ((v - min) / (max - min)) * 78);
  const name = props.metric === '1rm' ? t.exercises.metric1rm : props.metric === 'heaviest' ? t.exercises.metricHeaviest : t.exercises.metricVolume;
  const first = points[0]!;
  const lastP = points[points.length - 1]!;
  // Every session gets its date under the chart up to six; more thin out to four.
  const ticks = points.length <= 6 ? points : [0, Math.round((points.length - 1) / 3), Math.round((2 * (points.length - 1)) / 3), points.length - 1].map((i) => points[i]!);
  return (
    <div>
      <div className="bl-chart" role="img" aria-label={t.exercises.chartLabel(name, kg(first.v), shortDate(first.h.performedAt), kg(lastP.v), shortDate(lastP.h.performedAt))}>
        <svg viewBox="0 0 320 160" preserveAspectRatio="none" aria-hidden="true">
          <line className="grid" x1="0" y1="40" x2="320" y2="40" />
          <line className="grid" x1="0" y1="90" x2="320" y2="90" />
          <polyline className="ln" points={points.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')} />
          {points.map((p, i) => (
            <circle key={p.h.sessionId} className={p.h.sessionId === props.recordSession ? 'pt rec' : 'pt'} cx={x(i)} cy={y(p.v)} r={p.h.sessionId === props.recordSession ? 5 : 4} />
          ))}
        </svg>
      </div>
      <div className="bl-x" aria-hidden="true">
        {ticks.map((p) => (
          <span key={p.h.sessionId}>{shortDate(p.h.performedAt)}</span>
        ))}
      </div>
    </div>
  );
}

export { workoutInput };
