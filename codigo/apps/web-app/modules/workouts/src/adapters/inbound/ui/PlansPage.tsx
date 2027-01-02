// Tela TreinosPlano, Planos de treino (RF-SAU-TREINO-018, r31): the member's active plan with Arquivar, the family's
// saved plans (the member's own comes back as it was; someone else's becomes a copy, RN-SAU-TREINO-016) and the
// member's free workouts, at /workouts/plans. Choosing opens the plan's sheet; the owner may delete a saved plan.

import { Avatar, Dialog, Screen, Sheet, listItemClass, ListItemContent, ListItemIcon, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { retryLateMember } from '@mfp/web-networking';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useLibraryUseCases, useProtoState } from '../../../di/workouts-dependencies.tsx';
import { compareInstants, type FreeWorkout, type Household, type Member, type PlanSummary } from '../../../domain/workouts.ts';
import { DumbbellIcon, LoadScreen, LoadState, PlanIcon, keys, memberParam, nameOf, toneOf, useCommand, useHousehold, useMember, withParams, WorkoutsTopBar } from './library-common.tsx';
import { mediumDate, dot, duration, lastDone, weekdayName } from './library-format.ts';
import { t } from './texts.ts';

const ROOT = routes.workouts.root();
const countText = (n: number, one: (n: number) => string, many: (n: number) => string) => (n === 1 ? one(n) : many(n));
const workoutsText = (n: number) => countText(n, t.workouts.countWorkoutsOne, t.workouts.countWorkouts);
const exercisesText = (n: number) => countText(n, t.workouts.countExercisesOne, t.workouts.countExercises);

/** "Ciclo de 8 dias · 6 treinos, 2 folgas"; "Ciclo de 1 dia" with a single position (DIV-224). */
export const cycleSummaryText = (days: number, workouts: string, rests: string) =>
  (days === 1 ? t.workouts.cycleSummaryOne : t.workouts.cycleSummary)(days, workouts, rests);

/** "Por estrutura · Ciclo de 8 dias · 6 treinos, 2 folgas" / "Por dia da semana · 3 treinos". */
export function planSummaryText(p: PlanSummary): string {
  if (p.model === 'weekly') return dot(t.workouts.planByWeekday, workoutsText(p.workouts));
  return dot(t.workouts.workoutPlanByStructure, cycleSummaryText(p.days, workoutsText(p.workouts), countText(p.rests, t.workouts.countRestsOne, t.workouts.countRests)));
}

/** "8 exercícios · cerca de 1 h 05 · ontem". */
export const freeWorkoutMeta = (w: FreeWorkout, today: string): string => dot(exercisesText(w.exerciseCount), t.workouts.aboutDuration(duration(w.estimatedMinutes)), lastDone(w.lastSessionAt, today) ?? t.workouts.notDoneYet);

/** The prototype states of this page (fake adapters only): the sheet or dialog each one opens. */
const PROTO_OPEN: Readonly<Record<string, { readonly overlay: NonNullable<Overlay>['kind']; readonly plan: string }>> = {
  arquivarPlano: { overlay: 'archive', plan: 'p-ppl' },
  escolherPlano: { overlay: 'choose', plan: 'p-forca' },
  escolherPlanoOutro: { overlay: 'choose', plan: 'p-corpo-todo' },
  excluirPlano: { overlay: 'delete', plan: 'p-forca' },
};

type Overlay = { readonly kind: 'archive' | 'choose' | 'delete'; readonly planId: string } | null;

export function PlansPage() {
  const uc = useLibraryUseCases();
  const proto = useProtoState();
  const household = useHousehold();
  const hh = household.data;
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [member, familyRead] = useMember(household);
  const memberId = member?.memberId ?? '';
  const plans = useQuery({ retry: retryLateMember, queryKey: keys.plans(memberId), queryFn: ({ signal }) => uc.plans(memberId, { signal }), enabled: !!member });
  const [overlay, setOverlay] = useState<Overlay>(null);
  const archive = useCommand(uc.archivePlan);
  const choose = useCommand(uc.choosePlan);
  const remove = useCommand(uc.deletePlan);
  const seeded = useRef(false);
  /** The sheet closed with the tap: what the service refused, or did not answer, is said here (DIV-2180). */
  const notSaved = () => snackbar({ text: t.workouts.saveFailed, tone: 'error' });
  const data = plans.data;

  useEffect(() => {
    const open = proto ? PROTO_OPEN[proto] : undefined;
    if (seeded.current || !open || !data) return;
    seeded.current = true;
    setOverlay({ kind: open.overlay, planId: open.plan });
  }, [proto, data]);

  if (!hh || !member) return <LoadScreen of={[familyRead]} overline={dot(t.nav.health, t.nav.workoutsSection)} title={t.workouts.plans} back={ROOT} />;
  const keep = memberParam(hh, member);
  const back = withParams(ROOT, keep);
  const today = uc.today();
  const close = () => setOverlay(null);
  const all = data ? [...(data.active ? [data.active] : []), ...data.saved] : [];
  const shown = overlay ? all.find((p) => p.planId === overlay.planId) : undefined;
  const owner = (p: PlanSummary) => hh.members.find((m) => m.memberId === p.memberId);
  const own = shown?.memberId === member.memberId;

  return (
    <Screen
      className="tp-screen"
      centered
      gap={4}
      aria-labelledby="tp-plans-title"
      topBar={<WorkoutsTopBar back={back} overline={dot(t.nav.health, t.nav.workoutsSection)} title={<span id="tp-plans-title">{t.workouts.plans}</span>} />}
    >
      {plans.isPending || plans.error ? <LoadState of={[plans]} /> : null}
      {data ? (
        <>
          {data.active ? (
            <section className="tp-block" aria-labelledby="tp-plans-active">
              <h2 className="tp-block__title" id="tp-plans-active">
                {t.workouts.activePlanTitle}
              </h2>
              <div className="tp-plan">
                <span className="tp-plan__icon">
                  <PlanIcon />
                </span>
                <div className="tp-plan__text">
                  <p className="tp-plan__name">{data.active.name}</p>
                  <p className="tp-plan__meta">{planSummaryText(data.active)}</p>
                </div>
                <button type="button" className="mfp-button mfp-button--outline mfp-button--sm" onClick={() => setOverlay({ kind: 'archive', planId: data.active!.planId })}>
                  {t.workouts.archive}
                </button>
              </div>
            </section>
          ) : null}
          {data.saved.length ? (
            <section className="tp-block" aria-labelledby="tp-plans-saved">
              <h2 className="tp-block__title" id="tp-plans-saved">
                {t.workouts.savedPlans}
              </h2>
              <p className="tp-block__hint">{t.workouts.savedPlansHint}</p>
              <ul className="mfp-list" aria-labelledby="tp-plans-saved">
                {data.saved.map((p) => {
                  const who = owner(p);
                  return (
                    <li key={p.planId}>
                      <button type="button" className={listItemClass(false, 'mfp-list-item--interactive')} onClick={() => setOverlay({ kind: 'choose', planId: p.planId })}>
                        <ListItemContent
                          leading={who ? <Avatar name={who.displayName} tone={toneOf(hh, who)} /> : undefined}
                          title={p.name}
                          meta={dot(who ? nameOf(hh, who) : null, planSummaryText(p), t.workouts.savedOn(mediumDate(p.updatedAt)))}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
          <FreeWorkouts household={hh} member={member} workouts={data.freeWorkouts} today={today} hint />
        </>
      ) : null}

      <Dialog
        open={overlay?.kind === 'archive' && !!shown}
        alert={false}
        title={t.workouts.archiveTitle(shown?.name ?? '')}
        body={t.workouts.archiveBody(workoutsText(shown?.workouts ?? 0))}
        onClose={close}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={close}>
              {t.common.cancel}
            </button>
            <button
              type="button"
              className="mfp-button mfp-button--primary"
              onClick={async () => {
                if (!shown) return;
                close();
                try {
                  await archive.mutateAsync([shown.planId]);
                } catch {
                  return notSaved();
                }
                snackbar({ text: t.workouts.archived(shown.name) });
                navigate(back);
              }}
            >
              {t.workouts.archive}
            </button>
          </>
        }
      />
      <Sheet open={overlay?.kind === 'choose' && !!shown} title={shown?.name ?? ''} onClose={close} closeLabel={t.common.close}>
        {shown ? (
          <div className="tp-form">
            <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
              {dot(own ? t.health.memberYou : (owner(shown)?.displayName ?? null), planSummaryText(shown), t.workouts.savedOn(mediumDate(shown.updatedAt)))}
            </p>
            <ol className="tp-plan-sheet__days">
              {shown.positions
                .filter((x) => shown.model === 'cycle' || x.workoutId)
                .map((x, i) => {
                  const label = x.weekday ? weekdayName(x.weekday, 'short') : t.workouts.dayN(i + 1);
                  return (
                    <li key={i}>
                      {x.workoutId ? (
                        <>
                          {dot(label, x.workoutName ?? '')} <span>· {exercisesText(x.exerciseCount ?? 0)}</span>
                        </>
                      ) : (
                        dot(label, t.workouts.rest)
                      )}
                    </li>
                  );
                })}
            </ol>
            <p className="mfp-field__help" style={{ margin: 0 }}>
              {own ? t.workouts.chooseOwnHelp : t.workouts.chooseOtherHelp(owner(shown)?.displayName ?? '')}
            </p>
            <div className="tp-sheet-actions">
              <button
                type="button"
                className="mfp-button mfp-button--primary mfp-button--lg"
                onClick={async () => {
                  close();
                  try {
                    await choose.mutateAsync([member.memberId, shown.planId]);
                  } catch {
                    return notSaved();
                  }
                  navigate(back);
                }}
              >
                {own ? t.workouts.useThisPlan : t.workouts.useACopy}
              </button>
              {own ? (
                <button type="button" className="mfp-button mfp-button--text tp-danger-text" onClick={() => setOverlay({ kind: 'delete', planId: shown.planId })}>
                  {t.workouts.deletePlan}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </Sheet>
      <Dialog
        open={overlay?.kind === 'delete' && !!shown}
        title={t.workouts.deleteTitle(shown?.name ?? '')}
        body={t.workouts.deletePlanBody(workoutsText(shown?.workouts ?? 0))}
        onClose={() => shown && setOverlay({ kind: 'choose', planId: shown.planId })}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={() => shown && setOverlay({ kind: 'choose', planId: shown.planId })}>
              {t.common.cancel}
            </button>
            <button
              type="button"
              className="mfp-button mfp-button--danger"
              onClick={async () => {
                if (!shown) return;
                close();
                await remove.mutateAsync([shown.planId]).catch(notSaved);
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

/** The workouts done last come first; the ones never done after them, in their order. */
const recentFirst = (a: FreeWorkout, b: FreeWorkout): number => !a.lastSessionAt || !b.lastSessionAt ? Number(!!b.lastSessionAt) - Number(!!a.lastSessionAt) : compareInstants(b.lastSessionAt, a.lastSessionAt);

/** Treinos livres: the member's workouts outside the active plan (RF-SAU-TREINO-017, -018). */
export function FreeWorkouts(props: { readonly household: Household; readonly member: Member; readonly workouts: ReadonlyArray<FreeWorkout>; readonly today: string; readonly hint?: boolean; readonly children?: ReactNode }) {
  const keep = memberParam(props.household, props.member);
  if (!props.workouts.length && !props.children) return null;
  return (
    <section className="tp-block" aria-labelledby="tp-free-title">
      <h2 className="tp-block__title" id="tp-free-title">
        {t.workouts.freeWorkouts}
      </h2>
      {props.hint ? <p className="tp-block__hint">{t.workouts.freeWorkoutsHint}</p> : null}
      {props.workouts.length ? (
        <ul className="mfp-list" aria-labelledby="tp-free-title">
          {[...props.workouts].sort(recentFirst).map((w) => (
            <li key={w.workoutId}>
              <Link to={withParams(ROOT, { ...keep, workout: w.workoutId })} className={listItemClass(false, 'mfp-list-item--interactive')}>
                <ListItemContent leading={<ListItemIcon><DumbbellIcon /></ListItemIcon>} title={w.name} meta={freeWorkoutMeta(w, props.today)} />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {props.children}
    </section>
  );
}
