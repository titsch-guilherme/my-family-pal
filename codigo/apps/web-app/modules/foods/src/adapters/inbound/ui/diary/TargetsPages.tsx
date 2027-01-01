// Meta nutricional (RF-ALI-MACRO-001 to -005, -008, -009, -011): see the member's daily target, change it in grams
// or by calories and %, restore the goal's split, see the history, remove it and list the daily foods the menu takes off
// it (RF-ALI-MACRO-013, DailyFoodsPage). Prototype MetaNutricional, states `ver`, `sem`, `antiga`, `gramas`, `percentual`, `dependente`, `outroAdulto`, `historico` and `remover`. The suggested
// target (RF-ALI-MACRO-010) has its own page (TargetsSuggestPage); a stale one is flagged here (RF-ALI-MACRO-012).

import { ActionDock, Banner, Button, Dialog, EmptyState, Field, ListItem, ListItemContent, MacroSplit, Screen, SegmentedControl, listItemClass, useSnackbar } from '@mfp/ui';
import { routes, withoutThousands } from '@mfp/web-navigation';
import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import { effectiveKcal, gramsFromPercent, type Targets, type TargetsInput } from '../../../../domain/diary.ts';
import { authorName, calorieSplit } from '../../../../domain/food.ts';
import { commandErrorText } from '../error-text.ts';
import { FoodBar, Loading } from '../FoodBar.tsx';
import { num, percent, shortDate } from '../format.ts';
import { t } from '../texts.ts';
import { useFoodAction } from '../use-foods.ts';
import { shownWeight, useFoodUnits, weightUnitLabel } from '../food-units.ts';
import { RestoreIcon, TargetIcon } from '../icons.tsx';
import { kcal } from './diary-format.ts';
import { dailyFoodsMeta } from './DailyFoodsPage.tsx';
import { MemberChips } from './MemberChips.tsx';
import { useDiaryParams, useGoalSplit, useMemberTargets, useRememberSavedTargets } from './use-diary.ts';

type Split = { readonly carbs: number; readonly protein: number; readonly fat: number };

/** % of each macro: the stored split in percent mode, else from the grams' calories. */
export const splitOf = (targets: Targets): Split =>
  targets.mode === 'percent' && targets.percent ? targets.percent : calorieSplit({ carbsG: targets.carbsG ?? 0, proteinG: targets.proteinG ?? 0, fatG: targets.fatG ?? 0 });

const splitText = (s: Split) => `${s.carbs}/${s.protein}/${s.fat}`;

function TargetsSplit({ targets }: { readonly targets: Targets }) {
  const s = splitOf(targets);
  const g = (v: number | null) => (v === null ? '—' : `${kcal(v)} g`);
  return (
    <MacroSplit
      label={t.nutrition.splitLabel(String(s.carbs), String(s.protein), String(s.fat))}
      rows={[
        { kind: 'carbs', label: t.nutrition.carbs, percent: s.carbs, percentText: percent(s.carbs), amount: g(targets.carbsG) },
        { kind: 'protein', label: t.nutrition.protein, percent: s.protein, percentText: percent(s.protein), amount: g(targets.proteinG) },
        { kind: 'fat', label: t.nutrition.fat, percent: s.fat, percentText: percent(s.fat), amount: g(targets.fatG) },
      ]}
    />
  );
}

/** The split while it does not add up to 100%: the ring shares the real proportions and shows the sum in its center. */
function UnbalancedSplit({ split, sum }: { readonly split: Split; readonly sum: number }) {
  const row = (kind: 'carbs' | 'protein' | 'fat', label: string) => ({ kind, label, percent: (split[kind] / sum) * 100, percentText: percent(split[kind]), amount: '' });
  return (
    <div style={{ position: 'relative' }}>
      <MacroSplit
        label={`${percent(sum)}. ${t.nutrition.splitLabel(String(split.carbs), String(split.protein), String(split.fat))}`}
        rows={[row('carbs', t.nutrition.carbs), row('protein', t.nutrition.protein), row('fat', t.nutrition.fat)]}
      />
      {/* Over the 96 px donut of MacroSplit, which is vertically centered at the start of the row. */}
      <strong aria-hidden="true" style={{ position: 'absolute', insetInlineStart: 0, insetBlock: 0, width: 96, display: 'grid', placeItems: 'center' }}>
        {percent(sum)}
      </strong>
    </div>
  );
}

export function useTargetsScreen(history = false) {
  const params = useDiaryParams();
  const { context, memberId } = params;
  const query = useMemberTargets(context?.familyId, memberId, history);
  const memberName = params.member?.displayName ?? context?.memberNames[memberId] ?? '';
  const banner = params.self ? null : params.member?.kind === 'dependent' ? <Banner tone="info">{t.targets.dependentBanner(memberName)}</Banner> : <Banner tone="info">{t.targets.otherAdultBanner(memberName)}</Banner>;
  const q = params.query().replace(/[?&]date=[^&]*/, '').replace(/^&/, '?');
  return { params, query, memberName, banner, viewLink: `${routes.diary.targets()}${q}`, q };
}

/** Stale notices the person kept in this tab ("Manter"), per member and weight: not saved anywhere (RN-ALI-MACRO-016). */
const KEPT_STALE = new Set<string>();
onFamilyForgotten(() => KEPT_STALE.clear());

export function TargetsPage() {
  useFoodUnits();
  const { params, query, banner, q } = useTargetsScreen(true);
  const gateway = useFoodsGateway();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const remember = useRememberSavedTargets();
  const [removeOpen, setRemoveOpen] = useState(false);
  // Who left the family with it open gave place to the user: it would change the wrong person's data (DIV-2148).
  useEffect(() => setRemoveOpen(false), [params.gone]);
  const [kept, setKept] = useState(() => new Set(KEPT_STALE));
  const keep = (key: string) => {
    KEPT_STALE.add(key);
    setKept(new Set(KEPT_STALE));
  };
  const navigate = useNavigate();
  // Prototype MetaNutricional `outroAdulto`: another member's target names them in the overline.
  const topBar = <FoodBar title={t.targets.title} back={`${routes.diary.root()}${params.query()}`} {...(!params.self && params.member ? { overline: `${t.nav.nutrition} · ${params.member.displayName}` } : {})} />;
  const chips = params.context ? <MemberChips context={params.context} memberId={params.memberId} onPick={(m) => void navigate(`${routes.diary.targets()}${m === params.context!.memberId ? '' : `?member=${encodeURIComponent(m)}`}`)} /> : null;
  if (query.isError) return <Screen centered gap={4} topBar={topBar}><EmptyState role="alert" tone="danger" title={t.common.loadError} /></Screen>;
  if (!query.data || !params.context) return <Screen centered gap={4} topBar={topBar}><Loading what={t.targets.title} /></Screen>;
  const targets = query.data.targets;
  const editLink = `${routes.diary.targets()}/edit${q}`;
  const suggestLink = `${routes.diary.targets()}/suggest${q}`;
  if (!targets) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        {chips}
        {banner}
        <EmptyState
          tone="alimentacao"
          illustration={<TargetIcon />}
          title={params.self ? t.targets.emptyTitle : t.targets.changeOf(params.member?.displayName ?? '')}
          body={t.targets.emptyBody}
          actions={
            <>
              <Link to={editLink} className="mfp-button mfp-button--primary">
                {t.targets.setInGrams}
              </Link>
              {/* RN-ALI-MACRO-004: no suggestion for a dependent. */}
              {params.member?.kind === 'dependent' ? null : (
                <Link to={suggestLink} className="mfp-button mfp-button--outline">
                  {t.targets.calculateSuggestion}
                </Link>
              )}
            </>
          }
        />
        {params.member?.kind === 'dependent' ? <p className="mfp-nutri-note">{t.targets.dependentNoSuggestion}</p> : null}
      </Screen>
    );
  }
  // RN-ALI-MACRO-017: whoever sees and changes the target sees and changes the daily foods.
  const dailyRow = (
    <li>
      <Link to={`${routes.diary.targets()}/daily${q}`} className={listItemClass()}>
        <ListItemContent title={t.targets.dailyFoods} meta={dailyFoodsMeta(query.data.dailyFoods)} />
      </Link>
    </li>
  );
  const total = effectiveKcal(targets);
  const last = query.data.history?.[0];
  const staleKey = `${params.context.familyId}|${params.memberId}|${query.data.currentWeightKg ?? ''}`;
  const stale = query.data.staleSuggestion && !kept.has(staleKey);
  const remove = async () => {
    setRemoveOpen(false);
    const done = await action.run(async () => {
      await gateway.deleteMemberMacroTargets(params.context!.familyId, params.memberId);
      return true;
    });
    if (!done) return;
    remember(params.context!.familyId, params.memberId, null);
    snackbar({ text: t.targets.removed });
  };
  return (
    <Screen
      centered
      gap={4}
      topBar={topBar}
      dock={
        params.self ? undefined : (
          <ActionDock className="mfp-nutri-action-dock">
            <Link to={editLink} className="mfp-button mfp-button--primary mfp-button--lg">
              {t.targets.changeOf(params.member?.displayName ?? '')}
            </Link>
          </ActionDock>
        )
      }
      overlays={
        <Dialog
          open={removeOpen}
          alert
          title={t.targets.removeTitle}
          body={t.targets.removeBody}
          onClose={() => setRemoveOpen(false)}
          actions={
            <>
              <Button variant="text" onClick={() => setRemoveOpen(false)}>
                {t.common.cancel}
              </Button>
              <Button variant="danger" onClick={() => void remove()}>
                {t.diary.remove}
              </Button>
            </>
          }
        />
      }
    >
      {chips}
      {banner}
      {/* Prototype MetaNutricional `antiga` (RF-ALI-MACRO-012): the weight moved since the suggestion; the target never
          changes by itself. "Manter" hides the notice until the weight changes again. */}
      {stale ? (
        <Banner
          tone="warning"
          actions={
            <>
              <Link to={suggestLink} className="mfp-button mfp-button--text">
                {t.targets.recalculate}
              </Link>
              <Button variant="text" onClick={() => keep(staleKey)}>
                {t.targets.keep}
              </Button>
            </>
          }
        >
          {t.targets.staleBanner(last ? shortDate(last.changedAt) : '', num(shownWeight(query.data.suggestionWeightKg ?? 0), 1), num(shownWeight(query.data.currentWeightKg ?? 0), 1), weightUnitLabel())}
        </Banner>
      ) : null}
      {/* Prototype MetaNutricional `ver`: the target on the left and, from expanded, who sees it and the actions on the
          right; `outroAdulto`: another adult's target alone, with its change in the dock. */}
      <div className={params.self ? 'mfp-nutri-split' : 'mfp-nutri-stack'}>
        <section className="mfp-nutri-panel" aria-label={t.targets.daily}>
          <p className="mfp-nutri-note">{t.targets.daily}</p>
          {total !== null ? (
            <p className="mfp-nutri-big">
              {kcal(total)}
              <small>kcal</small>
            </p>
          ) : null}
          <TargetsSplit targets={targets} />
          {targets.origin === 'suggested' && last && query.data.weightGoalTargetKg != null ? (
            <p className="mfp-nutri-note">{t.targets.definedByPercentSuggested(shortDate(last.changedAt), t.goals.defaultNameReach(`${num(shownWeight(query.data.weightGoalTargetKg), 1)} ${weightUnitLabel()}`))}</p>
          ) : (params.self || params.member?.kind === 'dependent') && last ? <p className="mfp-nutri-note">{lastChangeText(shortDate(last.changedAt), last.changedBy === params.context.memberId ? t.diary.youLower : authorName(params.context, last.changedBy))}</p> : null}
        </section>
        {params.self ? (
          <div className="mfp-nutri-stack">
            <section className="mfp-nutri-panel" aria-labelledby="t-who">
              <h2 id="t-who">{t.targets.whoSees}</h2>
              <p className="mfp-nutri-note">{t.targets.whoSeesBody}</p>
            </section>
            <ul className="mfp-list">
              <li>
                <Link to={editLink} className={listItemClass()}>
                  <ListItemContent title={t.targets.change} />
                </Link>
              </li>
              {/* RN-ALI-MACRO-004: no suggestion for a dependent, not even on their own target. */}
              {params.member?.kind === 'dependent' ? null : (
                <li>
                  <Link to={suggestLink} className={listItemClass()}>
                    <ListItemContent title={t.targets.calculateSuggested} />
                  </Link>
                </li>
              )}
              {dailyRow}
              <li>
                <Link to={`${routes.diary.targets()}/history${q}`} className={listItemClass()}>
                  <ListItemContent title={t.targets.history} />
                </Link>
              </li>
              <li>
                <ListItem as="button" className="mfp-nutri-danger-row" title={t.targets.remove} onClick={() => setRemoveOpen(true)} />
              </li>
            </ul>
          </div>
        ) : null}
        {/* RF-ALI-MACRO-005: the responsible adult also removes a dependent's target. */}
        {!params.self ? (
          <ul className="mfp-list">
            {dailyRow}
            {params.member?.kind === 'dependent' ? (
              <li>
                <ListItem as="button" className="mfp-nutri-danger-row" title={t.targets.remove} onClick={() => setRemoveOpen(true)} />
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>
      {action.error ? <Banner tone="danger" role="alert">{commandErrorText(action.error)}</Banner> : null}
    </Screen>
  );
}

const toText = (v: number | null | undefined) => (v === null || v === undefined ? '' : String(v));
const parseInt0 = (s: string): number | null | typeof Number.NaN => {
  if (s.trim() === '') return null;
  const n = Number(withoutThousands(s).replace(',', '.'));
  return Number.isInteger(n) && n >= 0 ? n : Number.NaN;
};

/** The suggestion on its way to "Alterar meta", and whose it is: the history of the browser keeps it when the account or the family changes. */
export interface SuggestedTargets {
  readonly suggested?: Targets;
  readonly memberId: string | undefined;
}

export function TargetsEditPage() {
  const { params, query, banner, viewLink } = useTargetsScreen();
  const gateway = useFoodsGateway();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const remember = useRememberSavedTargets();
  const goalSplit = useGoalSplit(params);
  const current = query.data?.targets ?? null;
  const [mode, setMode] = useState<'grams' | 'percent' | null>(null);
  const [g, setG] = useState<{ carbs: string; protein: string; fat: string } | null>(null);
  const [p, setP] = useState<{ kcal: string; carbs: string; protein: string; fat: string } | null>(null);
  const [tried, setTried] = useState(false);
  // "Ajustar" on the suggestion opens this page with it, in calories and % (RF-ALI-MACRO-010 C01).
  const suggestion = useLocation().state as SuggestedTargets | null;
  const fromSuggestion = suggestion?.memberId === params.member?.memberId ? suggestion?.suggested : undefined;
  const topBar = <FoodBar title={params.self ? t.targets.editTitle : t.targets.changeOf(params.member?.displayName ?? '')} back={viewLink} />;
  if (!query.data || !params.context) return <Screen centered gap={4} topBar={topBar}>{query.isError ? <EmptyState role="alert" tone="danger" title={t.common.loadError} /> : <Loading what={t.targets.title} />}</Screen>;

  const start = fromSuggestion ?? current;
  const m = mode ?? start?.mode ?? 'grams';
  const grams = g ?? { carbs: toText(start?.carbsG), protein: toText(start?.proteinG), fat: toText(start?.fatG) };
  const startSplit = start ? splitOf(start) : goalSplit;
  const pct = p ?? { kcal: toText(effectiveKcal(start) ?? 2000), carbs: String(startSplit.carbs), protein: String(startSplit.protein), fat: String(startSplit.fat) };

  const gc = parseInt0(grams.carbs);
  const gp = parseInt0(grams.protein);
  const gf = parseInt0(grams.fat);
  const gramsOk = [gc, gp, gf].every((v) => !Number.isNaN(v)) && (gc ?? 0) <= 1000 && (gp ?? 0) <= 500 && (gf ?? 0) <= 400;
  const anyMacro = gc !== null || gp !== null || gf !== null;
  const gramsKcal = 4 * (gc || 0) + 4 * (gp || 0) + 9 * (gf || 0);

  const pk = parseInt0(pct.kcal);
  const split = { carbs: parseInt0(pct.carbs) || 0, protein: parseInt0(pct.protein) || 0, fat: parseInt0(pct.fat) || 0 };
  const sum = split.carbs + split.protein + split.fat;
  const kcalOk = typeof pk === 'number' && !Number.isNaN(pk) && pk >= 800 && pk <= 6000;
  const fromPct = kcalOk ? gramsFromPercent(pk as number, split) : null;

  const switchMode = (next: 'grams' | 'percent') => {
    if (next === m) return;
    if (next === 'percent' && anyMacro && gramsOk && gramsKcal > 0) {
      const s = calorieSplit({ carbsG: gc || 0, proteinG: gp || 0, fatG: gf || 0 });
      setP({ kcal: String(gramsKcal), carbs: String(s.carbs), protein: String(s.protein), fat: String(s.fat) });
    }
    if (next === 'grams' && fromPct && sum === 100) setG({ carbs: String(fromPct.carbsG), protein: String(fromPct.proteinG), fat: String(fromPct.fatG) });
    setMode(next);
    setTried(false);
  };

  const save = async () => {
    setTried(true);
    let input: TargetsInput;
    if (m === 'grams') {
      if (!gramsOk || !anyMacro) return;
      input = { mode: 'grams', kcal: null, carbsG: gc as number | null, proteinG: gp as number | null, fatG: gf as number | null, origin: 'manual' };
    } else {
      if (!kcalOk || sum !== 100 || !fromPct) return;
      input = { mode: 'percent', kcal: pk as number, ...fromPct, percent: split, origin: split.carbs === goalSplit.carbs && split.protein === goalSplit.protein && split.fat === goalSplit.fat ? 'default_split' : 'manual' };
    }
    const done = await action.run(async () => {
      await gateway.setMemberMacroTargets(params.context!.familyId, params.memberId, input);
      return true;
    });
    if (!done) return;
    remember(params.context!.familyId, params.memberId, input);
    snackbar({ text: t.targets.saved });
    void navigate(viewLink);
  };

  const restorable = split.carbs !== goalSplit.carbs || split.protein !== goalSplit.protein || split.fat !== goalSplit.fat;
  return (
    <Screen
      centered
      gap={4}
      topBar={topBar}
      dock={
        <ActionDock className="mfp-nutri-action-dock">
          <Button size="lg" busy={action.busy} disabled={m === 'percent' && sum !== 100} onClick={() => void save()}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      {banner}
      {/* Prototype MetaNutricional `gramas`, `percentual` and `dependente`: the mode, the fields and the notes in one
          `sx-stack`, 12 px apart. */}
      <div className="mfp-nutri-stack">
        <SegmentedControl
        label={t.targets.howToSet}
        mode="radio"
        className="mfp-nutri-segmented"
        value={m}
        onChange={switchMode}
        items={[
          { id: 'grams', label: t.targets.modeGrams },
          { id: 'percent', label: t.targets.modePercent },
        ]}
      />
      {m === 'grams' ? (
        <>
          <div className="mfp-nutri-fields">
            <Field label={t.nutrition.carbs} unit="g" inputMode="numeric" value={grams.carbs} onChange={(e) => setG({ ...grams, carbs: e.target.value })} />
            <Field label={t.nutrition.protein} unit="g" inputMode="numeric" value={grams.protein} onChange={(e) => setG({ ...grams, protein: e.target.value })} />
            <Field label={t.nutrition.fat} unit="g" inputMode="numeric" value={grams.fat} onChange={(e) => setG({ ...grams, fat: e.target.value })} />
          </div>
          {/* RN-ALI-MACRO-002: the derived calories show only when the three macros are set (DIV-325). */}
          {typeof gc === 'number' && typeof gp === 'number' && typeof gf === 'number' && gramsOk ? (
            <p className="mfp-nutri-note" aria-live="polite">
              {t.targets.totalKcal(kcal(gramsKcal))}
            </p>
          ) : null}
          {tried && !gramsOk ? <Banner tone="danger" role="alert">{t.targets.gramsInvalid}</Banner> : null}
          {tried && gramsOk && !anyMacro ? <Banner tone="danger" role="alert">{t.targets.macroRequired}</Banner> : null}
        </>
      ) : (
        <>
          <Field label={t.targets.kcalPerDayField} unit="kcal" inputMode="numeric" value={pct.kcal} onChange={(e) => setP({ ...pct, kcal: e.target.value })} error={tried && !kcalOk ? t.targets.kcalInvalid : undefined} />
          <div className="mfp-nutri-fields">
            <Field label={t.nutrition.carbs} unit="%" inputMode="numeric" value={pct.carbs} onChange={(e) => setP({ ...pct, carbs: e.target.value })} />
            <Field label={t.nutrition.protein} unit="%" inputMode="numeric" value={pct.protein} onChange={(e) => setP({ ...pct, protein: e.target.value })} />
            <Field label={t.nutrition.fat} unit="%" inputMode="numeric" value={pct.fat} onChange={(e) => setP({ ...pct, fat: e.target.value })} />
          </div>
          {sum === 100 ? (
            <>
              <p className="mfp-nutri-note" aria-live="polite">
                {t.targets.sum100(kcal(fromPct?.carbsG ?? 0), kcal(fromPct?.proteinG ?? 0), kcal(fromPct?.fatG ?? 0))}
              </p>
              {/* Prototype MetaNutricional `percentual`: the split as a donut under the fields. */}
              {fromPct ? <TargetsSplit targets={{ mode: 'percent', percent: split, kcal: pk as number, carbsG: fromPct.carbsG, proteinG: fromPct.proteinG, fatG: fromPct.fatG } as Targets} /> : null}
            </>
          ) : (
            <>
              <p className="mfp-nutri-note" role="alert" style={{ color: 'var(--mfp-danger-fg)' }}>
                {t.targets.sumNot100}
              </p>
              {/* RF-ALI-MACRO-009 C02: the ring shows how much the three add up to. */}
              {sum > 0 ? <UnbalancedSplit split={split} sum={sum} /> : null}
            </>
          )}
          {restorable ? (
            <Button variant="text" icon={<RestoreIcon />} onClick={() => setP({ ...pct, carbs: String(goalSplit.carbs), protein: String(goalSplit.protein), fat: String(goalSplit.fat) })}>
              {t.targets.restoreSplit(splitText(goalSplit))}
            </Button>
          ) : null}
        </>
      )}
        {/* RN-ALI-MACRO-004: the app never suggests a dependent's target (prototype MetaNutricional `dependente`). */}
        {params.member?.kind === 'dependent' && !params.self ? <p className="mfp-nutri-note">{t.targets.dependentNoSuggestion}</p> : null}
        {/* RN-ALI-MACRO-004: the notice shows on the first definition and on every edit (DIV-327). */}
        <p className="mfp-nutri-note">{t.targets.healthNotice}</p>
      </div>
      {action.error ? <Banner tone="danger" role="alert">{commandErrorText(action.error)}</Banner> : null}
    </Screen>
  );
}

/** "Última alteração: 8 dez · Marina", or only the date when who changed it left the family. */
const lastChangeText = (date: string, author: string | undefined) => t.targets.lastChange(date, author ?? '').replace(/ · $/, '');

export function TargetsHistoryPage() {
  const { params, query, viewLink } = useTargetsScreen(true);
  const topBar = <FoodBar title={t.targets.historyTitle} back={viewLink} />;
  if (!query.data || !params.context) return <Screen centered gap={4} topBar={topBar}>{query.isError ? <EmptyState role="alert" tone="danger" title={t.common.loadError} /> : <Loading what={t.targets.title} />}</Screen>;
  const items = query.data.history ?? [];
  const who = (id: string) => (id === params.context!.memberId ? t.diary.youLower : authorName(params.context!, id));
  return (
    <Screen centered gap={4} topBar={topBar}>
      <ul className="mfp-list">
        {items.map((h, i) => {
          const total = effectiveKcal(h.targets);
          // The first target typed in grams reads as it was created, in grams; the others compare by calories and split.
          const createdInGrams = i === items.length - 1 && h.targets.mode === 'grams';
          const title =
            h.targets.carbsG === null && h.targets.proteinG === null && h.targets.fatG === null
              ? t.targets.removedEntry
              : total !== null && !createdInGrams
                ? `${kcal(total)} kcal · ${splitText(splitOf(h.targets))}`
                : t.targets.created(String(h.targets.carbsG ?? '—'), String(h.targets.proteinG ?? '—'), String(h.targets.fatG ?? '—'));
          const meta = [shortDate(h.changedAt), who(h.changedBy), h.targets.origin === 'suggested' ? t.targets.suggestedByGoal : null].filter(Boolean).join(' · ');
          return (
            <li key={`${h.changedAt}-${i}`}>
              <ListItem title={title} meta={meta} />
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}
