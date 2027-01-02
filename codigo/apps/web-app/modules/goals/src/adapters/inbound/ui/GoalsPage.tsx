// Tela Objetivos (RF-SAU-OBJETIVO-001, -005, -006, -007): the member's goals by state, with current value and
// progress; a goal that reached its target offers to complete it; actions, deletion and the dependent warning.

import { ActionDock, Badge, Checkbox, Dialog, EmptyState, ListItemContent, ListItemIcon, Screen, SegmentedControl, Sheet, listItemClass, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useGoalsUseCases, useProtoState } from '../../../di/goals-dependencies.tsx';
import type { Goal, GoalStatus, Household, Member } from '../../../domain/health.ts';
import { ArchiveIcon, ChartIcon, CheckIcon, EditIcon, GoalProgress, HealthHeader, HealthTopBar, LoadScreen, LoadState, ReactivateIcon, TrashIcon, goalMeta, goalValue, memberQuery, overlineFor, useMemberParam } from './common.tsx';
import { DependentNotice, needsDependentNotice } from './dependent-notice.tsx';
import { useFormsOver } from './form-draft.ts';
import { formatNumber, lowerFirst, shownSymbol, subjectName, useUnitsChoice } from './format.ts';
import { useDeleteGoal, useGoals, useHousehold, useUpdateGoal } from './state.ts';
import { t } from './texts.ts';

const TAB_OF: Record<string, GoalStatus> = { concluidos: 'completed', arquivados: 'archived' };

/** Member a prototype state shows (`?state=vazio` is Marina, the dependent states are Theo). */
export function protoMember(household: Household | undefined, proto: string | null): Member | undefined {
  if (!household || !proto) return undefined;
  // DEC-643: Marina sees Guilherme's goals.
  if (proto === 'outroAdulto') return household.members.find((m) => m.kind === 'adult' && m.displayName === 'Guilherme');
  if (proto === 'vazio') return household.members.find((m) => m.kind === 'adult' && m.memberId !== household.viewerMemberId);
  if (proto === 'dependente' || proto === 'avisoDependente') return household.members.find((m) => m.kind === 'dependent');
  return undefined;
}

/** What the app says after each change of state (RN-SAU-OBJETIVO-011). */
export const statusNotice = (status: GoalStatus): string => ({ active: t.goals.reactivatedNotice, completed: t.goals.completedNotice, archived: t.goals.archivedNotice })[status];

type Overlay =
  | { readonly kind: 'actions'; readonly goal: Goal }
  | { readonly kind: 'reached'; readonly goal: Goal }
  | { readonly kind: 'delete'; readonly goal: Goal }
  | { readonly kind: 'dependent' }
  | null;

export function GoalCard(props: { readonly goal: Goal; readonly to?: string; readonly onOpen?: () => void }) {
  const { goal } = props;
  const badge =
    goal.status === 'completed' ? <Badge tone="success">{t.goals.completed}</Badge> : goal.status === 'archived' ? <Badge>{t.goals.archived}</Badge> : goal.targetReached ? <Badge tone="success">{t.goals.targetReached}</Badge> : null;
  const end =
    goal.status === 'completed' ? t.goals.completedLower : goal.status === 'archived' ? t.goals.archivedLower : goal.targetReached ? t.goals.targetReachedLower : t.goals.remaining(goalValue(goal, goal.remaining));
  const body = (
    <>
      <div className="mfp-goals-card__top">
        <div>
          <h3 className="mfp-goals-card__title">{goal.title}</h3>
          <p className="mfp-goals-card__meta">{goalMeta(goal)}</p>
        </div>
        {badge}
      </div>
      <span className="mfp-goals-card__now">
        {formatNumber(goal.currentValue, goal.unit, goal.type === 'performance')}
        <small>{shownSymbol(goal.unit)}</small>
      </span>
      <GoalProgress goal={goal} end={end} />
    </>
  );
  return props.onOpen ? (
    <button type="button" className="mfp-goals-card" onClick={props.onOpen}>
      {body}
    </button>
  ) : (
    <Link to={props.to ?? routes.goals.root()} className="mfp-goals-card">
      {body}
    </Link>
  );
}

export function GoalsPage() {
  useUnitsChoice();
  useFormsOver();
  const household = useHousehold();
  const proto = useProtoState();
  const [params] = useSearchParams();
  const [paramMember, familyRead] = useMemberParam(household, 'viewer');
  const to = (memberId: string) => `?member=${encodeURIComponent(memberId)}`;
  const member = (params.get('member') ? undefined : protoMember(household.data, proto)) ?? paramMember;
  const all = useGoals(member?.memberId, undefined);
  const status: GoalStatus = (params.get('status') as GoalStatus | null) ?? TAB_OF[proto ?? ''] ?? 'active';
  const navigate = useNavigate();
  const uc = useGoalsUseCases();
  const snackbar = useSnackbar();
  /** The confirmation closed with the tap: what the service refused, or did not answer, is said here (DIV-2180). */
  const notSaved = () => snackbar({ text: t.workouts.saveFailed, tone: 'error' });
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [understood, setUnderstood] = useState(false);
  const update = useUpdateGoal();
  const remove = useDeleteGoal();
  const seeded = useRef(false);

  const goals = all.data ?? [];
  // Who left the family with a sheet open gave place to the viewer: what the sheet saves would go to the wrong person (DIV-2144).
  useEffect(() => setOverlay(null), [member?.memberId]);
  // Opens the overlay a prototype state shows (fake adapters only), once the data is there.
  useEffect(() => {
    if (seeded.current || !proto || !all.data) return;
    seeded.current = true;
    const active = all.data.filter((g) => g.status === 'active');
    if (proto === 'acoes' && active[0]) setOverlay({ kind: 'actions', goal: active[0] });
    if (proto === 'alvoAtingido') {
      const reached = active.find((g) => g.targetReached);
      if (reached) setOverlay({ kind: 'reached', goal: reached });
    }
    if (proto === 'excluir') {
      const g = active.find((x) => x.entryCount > 1);
      if (g) setOverlay({ kind: 'delete', goal: g });
    }
    if (proto === 'excluirSimples') {
      const g = active.find((x) => x.entryCount <= 1);
      if (g) setOverlay({ kind: 'delete', goal: g });
    }
    if (proto === 'avisoDependente') setOverlay({ kind: 'dependent' });
    if (proto === 'arquivado' || proto === 'avisoComTreino') snackbar({ text: t.goals.archivedNotice, duration: 0 });
    if (proto === 'criado') {
      const g = active.find((x) => x.measureId === 'circumference-waist') ?? active[active.length - 1];
      if (g) snackbar({ text: t.goals.created(g.title), duration: 0 });
    }
  }, [proto, all.data, snackbar]);

  if (!household.data || !member) return <LoadScreen of={[familyRead]} overline={t.nav.health} title={t.nav.goals} />;
  const hh = household.data;
  const forMember = memberQuery(hh, member);
  const shown = goals.filter((g) => g.status === status);
  const hasOthers = goals.some((g) => g.status !== 'active');
  const dependent = member.kind === 'dependent';
  const ownDependent = hh.viewerKind === 'dependent';
  const statusHref = (s: GoalStatus) => `${routes.goals.root()}?${new URLSearchParams({ ...(forMember ? { member: member.memberId } : {}), ...(s === 'active' ? {} : { status: s }) }).toString()}`;
  const close = () => {
    setOverlay(null);
    setUnderstood(false);
  };
  const newGoal = () => (needsDependentNotice(hh, member) ? setOverlay({ kind: 'dependent' }) : navigate(`${routes.goals.root()}/new${forMember}`));
  const empty = all.data && goals.length === 0;
  const dockLabel = empty ? t.goals.createFirst : dependent && !ownDependent ? t.goals.newFor(member.displayName) : t.goals.new;

  const setStatus = async (goal: Goal, next: GoalStatus) => {
    close();
    try {
      await update.mutateAsync([goal.goalId, { status: next }]);
    } catch {
      return notSaved();
    }
    snackbar({ text: statusNotice(next) });
    navigate(statusHref(next));
  };

  return (
    <Screen
      centered
      gap={4}
      aria-labelledby="goals-title"
      topBar={<HealthTopBar overline={overlineFor(hh, member, t.nav.health)} title={<span id="goals-title">{t.nav.goals}</span>} />}
      dock={
        overlay ? undefined : (
          <ActionDock aria-label={t.common.mainAction} role="group" withTabBar>
            <div className="mfp-goals-dock">
              <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" onClick={newGoal}>
                {dockLabel}
              </button>
            </div>
          </ActionDock>
        )
      }
    >
      <HealthHeader household={hh} member={member} to={(id) => `${routes.goals.root()}${id === hh.viewerMemberId ? '' : `?member=${id}`}`} guardianText={t.goals.guardianBanner} />
      {hasOthers ? (
        <SegmentedControl
          className="mfp-goals-tabs"
          label={t.goals.statusLabel}
          value={status}
          items={[
            { id: 'active', label: t.goals.tabActive },
            { id: 'completed', label: t.goals.tabCompleted },
            { id: 'archived', label: t.goals.tabArchived },
          ]}
          onChange={(s) => navigate(statusHref(s))}
        />
      ) : null}
      {all.isPending || all.error ? <LoadState of={[all]} /> : null}
      {empty ? (
        <EmptyState className="mfp-goals-empty" tone="saude" illustration={<ChartIcon />} title={t.goals.emptyTitle} body={t.goals.emptyBody} />
      ) : (
        <div className="mfp-goals-grid">
          {shown.map((g) =>
            g.status === 'active' && g.targetReached ? (
              <GoalCard key={g.goalId} goal={g} onOpen={() => setOverlay({ kind: 'reached', goal: g })} />
            ) : (
              <GoalCard key={g.goalId} goal={g} to={`${routes.goals.root()}/${g.goalId}`} />
            ),
          )}
        </div>
      )}
      {status === 'archived' && shown.length > 0 ? <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>{t.goals.archivedHint}</p> : null}

      <GoalActionsSheet goal={overlay?.kind === 'actions' ? overlay.goal : null} onClose={close} onDelete={(goal) => setOverlay({ kind: 'delete', goal })} onStatus={setStatus} />
      <Dialog
        open={overlay?.kind === 'reached'}
        alert={false}
        title={overlay?.kind === 'reached' ? t.goals.reachedTitle(goalValue(overlay.goal, overlay.goal.targetValue, true)) : ''}
        body={overlay?.kind === 'reached' ? t.goals.reachedBody(overlay.goal.title) : ''}
        onClose={close}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={close}>
              {t.common.notNow}
            </button>
            <button type="button" className="mfp-button mfp-button--primary" onClick={() => overlay?.kind === 'reached' && void setStatus(overlay.goal, 'completed')}>
              {t.goals.completeGoal}
            </button>
          </>
        }
      />
      <DeleteGoalDialog
        goal={overlay?.kind === 'delete' ? overlay.goal : null}
        understood={understood}
        onUnderstood={setUnderstood}
        onClose={close}
        onArchive={(goal) => void setStatus(goal, 'archived')}
        onDelete={async (goal) => {
          close();
          try {
            await remove.mutateAsync([goal.goalId]);
          } catch {
            return notSaved();
          }
          snackbar({ text: t.goals.deletedNotice });
        }}
      />
      <DependentNotice household={hh} member={member} open={overlay?.kind === 'dependent'} onCancel={close} onAccept={() => navigate(`${routes.goals.root()}/new${forMember}`)} />
    </Screen>
  );
}

/** Actions of a goal (Objetivos, estado acoes): edit, complete, archive, delete; text rows, as the approved sheet renders them. */
export function GoalActionsSheet(props: { readonly goal: Goal | null; readonly onClose: () => void; readonly onDelete: (goal: Goal) => void; readonly onStatus: (goal: Goal, status: GoalStatus) => void }) {
  const { goal } = props;
  return (
    <Sheet open={!!goal} title={goal?.title ?? ''} onClose={props.onClose} closeLabel={t.common.close}>
      {goal ? (
        <ul className="mfp-list">
          <li>
            <Link to={`${routes.goals.root()}/${goal.goalId}/edit`} className={listItemClass(false, 'mfp-list-item--interactive')}>
              <ListItemContent title={t.goals.actionEdit} leading={<ListItemIcon><EditIcon /></ListItemIcon>} />
            </Link>
          </li>
          {goal.status === 'active' ? (
            <>
              <li>
                <button type="button" className={listItemClass(false, 'mfp-list-item--interactive')} onClick={() => props.onStatus(goal, 'completed')}>
                  <ListItemContent title={t.goals.complete} leading={<ListItemIcon><CheckIcon /></ListItemIcon>} />
                </button>
              </li>
              <li>
                <button type="button" className={listItemClass(false, 'mfp-list-item--interactive')} onClick={() => props.onStatus(goal, 'archived')}>
                  <ListItemContent title={t.goals.archive} meta={t.goals.archiveHelp} leading={<ListItemIcon><ArchiveIcon /></ListItemIcon>} />
                </button>
              </li>
            </>
          ) : (
            <li>
              <button type="button" className={listItemClass(false, 'mfp-list-item--interactive')} onClick={() => props.onStatus(goal, 'active')}>
                <ListItemContent title={t.goals.reactivate} leading={<ListItemIcon><ReactivateIcon /></ListItemIcon>} />
              </button>
            </li>
          )}
          <li>
            <button type="button" className={listItemClass(false, 'mfp-list-item--interactive mfp-goals-danger')} onClick={() => props.onDelete(goal)}>
              <ListItemContent title={t.common.delete} leading={<ListItemIcon tone="danger"><TrashIcon /></ListItemIcon>} />
            </button>
          </li>
        </ul>
      ) : null}
    </Sheet>
  );
}

/** Deleting a goal (RN-SAU-OBJETIVO-007): simple with only the start entry, reinforced with others, offering to archive. */
export function DeleteGoalDialog(props: {
  readonly goal: Goal | null;
  readonly understood: boolean;
  readonly onUnderstood: (value: boolean) => void;
  readonly onClose: () => void;
  readonly onArchive: (goal: Goal) => void;
  readonly onDelete: (goal: Goal) => void;
}) {
  const { goal } = props;
  const reinforced = (goal?.entryCount ?? 0) > 1;
  return (
    <Dialog
      open={!!goal}
      alert={false}
      closesOutside={false}
      title={goal ? t.goals.deleteTitle(goal.title) : ''}
      body={goal ? (reinforced ? t.goals.deleteBody(goal.entryCount, lowerFirst(subjectName(goal))) : t.goals.deleteSimpleBody) : ''}
      onClose={props.onClose}
      actions={
        goal ? (
          reinforced ? (
            <>
              <button type="button" className="mfp-button mfp-button--text" onClick={props.onClose}>
                {t.common.cancel}
              </button>
              <button type="button" className="mfp-button mfp-button--text" onClick={() => props.onArchive(goal)}>
                {t.goals.archive}
              </button>
              <button type="button" className="mfp-button mfp-button--danger" disabled={!props.understood} onClick={() => props.onDelete(goal)}>
                {t.common.delete}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="mfp-button mfp-button--text" onClick={props.onClose}>
                {t.common.cancel}
              </button>
              <button type="button" className="mfp-button mfp-button--danger" onClick={() => props.onDelete(goal)}>
                {t.common.delete}
              </button>
            </>
          )
        ) : null
      }
    >
      {goal && reinforced ? (
        <div style={{ marginTop: 4 }}>
          <Checkbox label={t.goals.deleteConfirm(goal.entryCount)} checked={props.understood} onChange={(e) => props.onUnderstood(e.target.checked)} />
        </div>
      ) : null}
    </Dialog>
  );
}
