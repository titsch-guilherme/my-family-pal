// Calcular meta (RF-ALI-MACRO-010): an adult's suggested target from the weight goal, the pace and the activity level,
// over what the health area knows of the member (DEC-744). Prototype MetaNutricional `sugerida`. The account is the
// service's (QRY-CalculateSuggestedMacroTargets); "Usar esta meta" writes in the health area only what was missing
// there (weight record, weight goal, profile; RN-ALI-MACRO-014, -015) and then saves the target with origin
// `suggested`. Never offered for a dependent (RN-ALI-MACRO-004).

import { ActionDock, Banner, Button, Checkbox, EmptyState, Field, MacroSplit, Screen, SelectField, useSnackbar } from '@mfp/ui';
import { routes, uiLocale } from '@mfp/web-navigation';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import type { ActivityLevel, ProfileField, Suggestion, SuggestionHealthWrites, SuggestionParams, Targets, TargetsInput, WeightGoal } from '../../../../domain/diary.ts';
import { ACTIVITY_LEVELS, NUTRITION_GOALS } from '../../../../domain/reference-names.generated.ts';
import { commandErrorText } from '../error-text.ts';
import { FoodBar, Loading } from '../FoodBar.tsx';
import { lower, num, percent } from '../format.ts';
import { t } from '../texts.ts';
import { useFoodAction } from '../use-foods.ts';
import { shownWeight, storedWeight, useFoodUnits, weightUnitLabel } from '../food-units.ts';
import { kcal } from './diary-format.ts';
import { useDiaryParams, useRememberSavedTargets } from './use-diary.ts';

const GOAL_IDS: Readonly<Record<WeightGoal, string>> = { lose: 'lose-weight', maintain: 'maintain-weight', gain: 'gain-weight' };
const GOALS: readonly WeightGoal[] = ['lose', 'maintain', 'gain'];
const goalOf = (goal: WeightGoal) => NUTRITION_GOALS.find((g) => g.id === GOAL_IDS[goal])!;
/** The catalog spells the level `very-active`; the contract, `very_active`. */
const levelOf = (id: string) => id.replace('-', '_') as ActivityLevel;
const levelName = (level: ActivityLevel) => ACTIVITY_LEVELS.find((a) => levelOf(a.id) === level)?.[uiLocale()] ?? level;

/** A number typed in a field, or undefined when empty or out of `[min, max]` (the contract's limits). */
const typed = (text: string, min: number, max: number, integer = false, toStored: (n: number) => number = (n) => n): number | undefined => {
  const n = toStored(Number(text.replace(',', '.')));
  return text.trim() !== '' && Number.isFinite(n) && n >= min && n <= max && (!integer || Number.isInteger(n)) ? n : undefined;
};

function SuggestionSplit({ targets }: { readonly targets: Targets }) {
  const s = targets.percent!;
  return (
    <MacroSplit
      label={t.nutrition.splitLabel(String(s.carbs), String(s.protein), String(s.fat))}
      rows={[
        { kind: 'carbs', label: t.nutrition.carbs, percent: s.carbs, percentText: percent(s.carbs), amount: `${kcal(targets.carbsG ?? 0)} g` },
        { kind: 'protein', label: t.nutrition.protein, percent: s.protein, percentText: percent(s.protein), amount: `${kcal(targets.proteinG ?? 0)} g` },
        { kind: 'fat', label: t.nutrition.fat, percent: s.fat, percentText: percent(s.fat), amount: `${kcal(targets.fatG ?? 0)} g` },
      ]}
    />
  );
}

export function TargetsSuggestPage() {
  useFoodUnits();
  const params = useDiaryParams();
  const { context, memberId } = params;
  const gateway = useFoodsGateway();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const remember = useRememberSavedTargets();
  const q = params.query().replace(/[?&]date=[^&]*/, '').replace(/^&/, '?');
  const viewLink = `${routes.diary.targets()}${q}`;
  const [goal, setGoal] = useState<WeightGoal | null>(null);
  const [pace, setPace] = useState<number | null>(null);
  const [level, setLevel] = useState<ActivityLevel | null>(null);
  const [resting, setResting] = useState<'profile' | 'informed' | null>(null);
  const [restingText, setRestingText] = useState('');
  const [weightText, setWeightText] = useState('');
  const [targetText, setTargetText] = useState('');
  const [heightText, setHeightText] = useState('');
  const [sex, setSex] = useState<'male' | 'female' | ''>('');
  const [birthDate, setBirthDate] = useState('');
  const dependent = params.member?.kind === 'dependent';

  const prefillQuery = useQuery({
    queryKey: ['foods', context?.familyId ?? '', 'suggestion', memberId, 'prefill'],
    queryFn: ({ signal }) => gateway.calculateSuggestedMacroTargets(context!.familyId, memberId, {}, { signal }),
    enabled: !!context && !!memberId && !dependent,
  });
  const prefill = prefillQuery.data?.prefill;
  // The saved name of the weight goal comes from the health area's goal query; without it, the default name (option B).
  const goalTitleQuery = useQuery({
    queryKey: ['foods', context?.familyId ?? '', 'suggestion', memberId, 'weight-goal-title'],
    queryFn: ({ signal }) => gateway.getActiveWeightGoalTitle(context!.familyId, memberId, { signal }),
    enabled: !!context && !!memberId && !!prefill?.hasWeightGoal,
    retry: false,
  });
  const g = goal ?? prefill?.goal ?? 'lose';
  const lv = level ?? prefill?.activityLevel ?? 'moderate';
  const rest = resting ?? (prefill?.restingKcal ? 'informed' : 'profile');
  const recommended = goalOf(g).recommendedPace ?? 0.5;
  const p = g === 'maintain' ? undefined : (pace ?? recommended);
  // Weights are typed in the unit of the preferences and kept in kg; the limits are the contract's, in kg.
  const weightKg = prefill?.currentWeightKg ?? typed(weightText, 20, 500, false, storedWeight);
  const targetKg = prefill?.hasWeightGoal ? (prefill.targetWeightKg ?? undefined) : typed(targetText, 20, 500, false, storedWeight);
  const restingKcal = rest === 'informed' ? (typed(restingText, 500, 10000, true) ?? (resting === null ? (prefill?.restingKcal ?? undefined) : undefined)) : undefined;
  const ask: SuggestionParams = {
    goal: g,
    activityLevel: lv,
    ...(p !== undefined ? { pacePercentPerWeek: p } : {}),
    ...(restingKcal !== undefined ? { restingKcal } : {}),
    ...(prefill?.currentWeightKg == null && weightKg !== undefined ? { weightKg } : {}),
    ...(!prefill?.hasWeightGoal && g !== 'maintain' && targetKg !== undefined ? { targetWeightKg: targetKg } : {}),
    ...(typed(heightText, 50, 272) !== undefined ? { heightCm: typed(heightText, 50, 272)! } : {}),
    ...(sex ? { sex } : {}),
    ...(birthDate ? { birthDate } : {}),
  };
  const calc = useQuery<Suggestion>({
    queryKey: ['foods', context?.familyId ?? '', 'suggestion', memberId, ask],
    queryFn: ({ signal }) => gateway.calculateSuggestedMacroTargets(context!.familyId, memberId, ask, { signal }),
    enabled: !!prefill,
    placeholderData: keepPreviousData,
  });

  const topBar = <FoodBar title={t.targets.calculateTitle} back={viewLink} />;
  if (dependent) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState title={t.targets.dependentNoSuggestion} />
      </Screen>
    );
  }
  if (prefillQuery.isError) return <Screen centered gap={4} topBar={topBar}><EmptyState role="alert" tone="danger" title={t.common.loadError} /></Screen>;
  if (!prefill || !context) return <Screen centered gap={4} topBar={topBar}><Loading what={t.targets.title} /></Screen>;

  const result = calc.data;
  const suggested = result?.problem ? undefined : result?.suggested;
  const missing: readonly ProfileField[] = result?.missingProfile ?? [];
  const askProfile = rest === 'profile' && (missing.some((f) => f !== 'weight') || heightText !== '' || sex !== '' || birthDate !== '');
  const usedWeight = weightKg ?? null;
  const explanation = result?.explanation;
  const unit = weightUnitLabel();
  const weightText1 = (kg: number) => num(shownWeight(kg), 1);
  const perWeek = (pct: number) => (usedWeight === null ? null : num(shownWeight((pct / 100) * usedWeight), 2));

  const useIt = async () => {
    if (!suggested) return;
    const profile: NonNullable<SuggestionHealthWrites['profile']> = {
      ...(ask.heightCm !== undefined ? { heightCm: ask.heightCm } : {}),
      ...(ask.sex ? { sex: ask.sex } : {}),
      ...(ask.birthDate ? { birthDate: ask.birthDate } : {}),
      ...(lv !== prefill.activityLevel ? { activityLevel: lv.replace('_', '-') as ActivityLevel } : {}),
      ...(restingKcal !== undefined && restingKcal !== prefill.restingKcal ? { restingEnergyKcal: restingKcal } : {}),
    };
    const writes: SuggestionHealthWrites = {
      ...(Object.keys(profile).length > 0 ? { profile } : {}),
      ...(!prefill.hasWeightGoal && g !== 'maintain' && targetKg !== undefined && weightKg !== undefined
        ? { weightGoal: { initialKg: weightKg, targetKg, title: t.goals.defaultNameReach(`${weightText1(targetKg)} ${unit}`) } }
        : prefill.currentWeightKg === null && weightKg !== undefined
          ? { weightKg }
          : {}),
    };
    const input: TargetsInput = { mode: 'percent', kcal: suggested.kcal, carbsG: suggested.carbsG, proteinG: suggested.proteinG, fatG: suggested.fatG, percent: suggested.percent ?? null, origin: 'suggested' };
    const done = await action.run(async () => {
      await gateway.writeSuggestionHealth(context.familyId, memberId, writes, params.today);
      await gateway.setMemberMacroTargets(context.familyId, memberId, input);
      return true;
    });
    if (!done) return;
    remember(context.familyId, memberId, suggested);
    snackbar({ text: t.targets.saved });
    void navigate(viewLink);
  };

  const estimate = (() => {
    if (!explanation || !suggested) return null;
    const total = kcal(explanation.maintenanceKcal ?? Math.round((explanation.bmrKcal * explanation.factor) / 10) * 10);
    const base = [total, kcal(explanation.bmrKcal), num(explanation.factor, 2), lower(levelName(lv))] as const;
    if (g === 'maintain' || p === undefined || usedWeight === null) return t.targets.estimateMaintain(...base);
    const adjust = kcal(Math.abs(explanation.adjustmentKcal));
    return g === 'lose'
      ? t.targets.estimate(...base, adjust, num(p, 2), weightText1(usedWeight), perWeek(p) ?? '', unit)
      : t.targets.estimateGain(...base, adjust, num(p, 2), weightText1(usedWeight), perWeek(p) ?? '', unit);
  })();

  return (
    <Screen
      centered
      gap={4}
      topBar={topBar}
      dock={
        <ActionDock className="mfp-nutri-action-dock">
          <Button size="lg" busy={action.busy} disabled={!suggested} onClick={() => void useIt()}>
            {t.targets.useThis}
          </Button>
        </ActionDock>
      }
    >
      <div className="mfp-nutri-stack">
        <p className="mfp-nutri-note">{t.targets.suggestionIntro}</p>
        <fieldset className="mfp-nutri-checks">
          <legend className="mfp-nutri-group">{t.targets.goal}</legend>
          {GOALS.map((id) => {
            const item = goalOf(id);
            return (
              <Checkbox
                key={id}
                card
                type="radio"
                name="goal"
                label={item[uiLocale()]}
                description={uiLocale() === 'en-US' ? item.descriptionEnUS : item.descriptionPtBR}
                checked={g === id}
                onChange={() => setGoal(id)}
              />
            );
          })}
        </fieldset>
        {/* RF-ALI-MACRO-010 C03 (DIV-232): with the weight goal of the health area, its target is on the screen. */}
        {g !== 'maintain' && prefill.hasWeightGoal && prefill.targetWeightKg != null ? (
          <p className="mfp-nutri-note">{t.targets.fromWeightGoal(goalTitleQuery.data ?? t.goals.defaultNameReach(`${weightText1(prefill.targetWeightKg)} ${unit}`))}</p>
        ) : null}
        {/* RN-ALI-MACRO-014: the weight and the target come from the health area; asked only when it has none. */}
        {prefill.currentWeightKg === null ? (
          <Field label={t.targets.currentWeightField(unit)} unit={unit} inputMode="decimal" value={weightText} onChange={(e) => setWeightText(e.target.value)} help={t.targets.currentWeightHint} />
        ) : null}
        {g !== 'maintain' && !prefill.hasWeightGoal ? (
          <Field label={t.targets.targetWeightField(unit)} unit={unit} inputMode="decimal" value={targetText} onChange={(e) => setTargetText(e.target.value)} help={t.targets.targetWeightHint} />
        ) : null}
        {result?.problem ? (
          <Banner tone="warning">{result.problem === 'target-not-below-current' ? t.targets.targetNotBelow(weightText1(usedWeight ?? 0), unit) : t.targets.targetNotAbove(weightText1(usedWeight ?? 0), unit)}</Banner>
        ) : null}
        {g !== 'maintain' ? (
          <>
            <SelectField
              label={t.targets.pacePerWeek}
              value={String(p)}
              onChange={(e) => setPace(Number(e.target.value))}
              options={goalOf(g).paces.map((v) => ({ value: String(v), label: perWeek(v) === null ? t.targets.paceOfWeight(num(v, 2)) : t.targets.paceOption(num(v, 2), perWeek(v)!, unit) }))}
            />
            <p className="mfp-nutri-note">{t.targets.recommendedPace(num(recommended, 2))}</p>
          </>
        ) : null}
        <fieldset className="mfp-nutri-checks">
          <legend className="mfp-nutri-group">{t.targets.restingEnergy}</legend>
          <Checkbox card type="radio" name="resting" label={t.targets.fromProfile} description={t.targets.fromProfileHint} checked={rest === 'profile'} onChange={() => setResting('profile')} />
          <Checkbox card type="radio" name="resting" label={t.targets.enterResting} description={t.targets.enterRestingHint} checked={rest === 'informed'} onChange={() => setResting('informed')} />
        </fieldset>
        {rest === 'informed' ? (
          <Field label={t.targets.restingKcalField} unit="kcal" inputMode="numeric" value={restingText || (resting === null && prefill.restingKcal ? String(prefill.restingKcal) : '')} onChange={(e) => { setResting('informed'); setRestingText(e.target.value); }} />
        ) : null}
        {/* RN-ALI-MACRO-015: height, sex and birth date asked only for the account, saying what for (C08). */}
        {askProfile ? (
          <>
            <p className="mfp-nutri-note">{t.targets.profileForCalculation}</p>
            {missing.includes('height') || heightText !== '' ? <Field label={t.targets.heightField} unit="cm" inputMode="numeric" value={heightText} onChange={(e) => setHeightText(e.target.value)} /> : null}
            {missing.includes('sex') || sex !== '' ? (
              <SelectField
                label={t.assessment.sex}
                value={sex}
                onChange={(e) => setSex(e.target.value as 'male' | 'female' | '')}
                options={[{ value: '', label: '—' }, { value: 'female', label: t.assessment.female }, { value: 'male', label: t.assessment.male }]}
              />
            ) : null}
            {missing.includes('birthDate') || birthDate !== '' ? <Field label={t.assessment.birthDate} type="date" max={params.today} value={birthDate} onChange={(e) => setBirthDate(e.target.value)} /> : null}
            {missing.length > 0 ? <p className="mfp-nutri-note">{t.targets.missingProfile}</p> : null}
          </>
        ) : null}
        <SelectField
          label={t.targets.activityLevel}
          value={lv}
          onChange={(e) => setLevel(e.target.value as ActivityLevel)}
          options={ACTIVITY_LEVELS.map((a) => ({ value: levelOf(a.id), label: a[uiLocale()] }))}
        />
        {suggested ? (
          <section className="mfp-nutri-panel" aria-label={t.targets.suggested} aria-live="polite">
            {estimate ? <p className="mfp-nutri-note">{estimate}</p> : null}
            <p className="mfp-nutri-note">{t.targets.suggested}</p>
            <p className="mfp-nutri-big">
              {kcal(suggested.kcal ?? 0)}
              <small>{t.targets.kcalPerDay}</small>
            </p>
            <SuggestionSplit targets={suggested} />
            {explanation?.floorApplied ? <p className="mfp-nutri-note">{t.targets.floorApplied(kcal(suggested.kcal ?? 0))}</p> : null}
            <Button variant="text" onClick={() => void navigate(`${routes.diary.targets()}/edit${q}`, { state: { suggested } })}>
              {t.targets.adjust}
            </Button>
          </section>
        ) : calc.isFetching && !result ? (
          <Loading what={t.targets.title} />
        ) : null}
      </div>
      {action.error ? <Banner tone="danger" role="alert">{commandErrorText(action.error)}</Banner> : null}
    </Screen>
  );
}
