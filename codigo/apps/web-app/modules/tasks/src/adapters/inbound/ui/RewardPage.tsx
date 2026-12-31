// Creates or changes a reward (prototype Recompensas, states nova and novaErros; RF-TAR-ESTRELA-004).

import { ActionDock, Banner, Button, Dialog, Field, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import type { BoardContext } from '../../../domain/board.ts';
import { MAX_REWARDS, mergeReward, rewardForm, rewardOf, validateReward, type Reward, type RewardForm as Form } from '../../../domain/stars.ts';
import { DESCRIPTION_MAX, TITLE_MAX } from '../../../domain/task-form.ts';
import { TaskRefusedError } from '../../../domain/tasks-gateway.ts';
import { IconPicker, LongText, MemberChips } from './form-parts.tsx';
import { FormShell } from './FormShell.tsx';
import { rewardIcon } from './icons.tsx';
import { NotLoaded, REWARDS_PATH } from './star-parts.tsx';
import './tasks.css';
import { t } from './texts.ts';
import { useBoardContext } from './use-board.ts';
import { useRewards } from './use-stars.ts';
import { useFocusOnError, useTaskCommand } from './use-task-form.ts';

function RewardForm({ context, reward }: { readonly context: BoardContext; readonly reward?: Reward }) {
  const navigate = useNavigate();
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const command = useTaskCommand(context);
  const family = context.members.map((m) => m.memberId);
  const [before] = useState(() => rewardForm(family, reward));
  const [form, setForm] = useState(before);
  const [tried, setTried] = useState(0);
  const [failure, setFailure] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const root = useFocusOnError(tried);
  const errors = tried > 0 ? validateReward(form) : [];
  const mine = rewardOf(form, family);
  const old = rewardOf(before, family);
  const dirty = JSON.stringify(mine) !== JSON.stringify(old);
  const leave = () => void navigate(REWARDS_PATH, { replace: true });
  const change = (next: Partial<Form>) => setForm((now) => ({ ...now, ...next }));

  const save = () => {
    setTried((n) => n + 1);
    if (validateReward(form).length > 0 || command.isPending) return;
    if (!online) return setFailure(t.planner.offlineForm);
    if (reward && !dirty) return leave();
    setFailure(null);
    command.mutate(
      async (gateway, familyId) => {
        if (!reward) return gateway.saveReward({ familyId, reward: mine });
        const { rewardId } = reward;
        try {
          return await gateway.saveReward({ familyId, reward: mine, existing: { rewardId, expectedVersion: reward.version } });
        } catch (error) {
          if (!(error instanceof TaskRefusedError && error.reason === 'changed')) throw error;
          // What somebody else changed in the other fields stays.
          const now = (await gateway.listRewards({ familyId })).rewards.find((r) => r.rewardId === rewardId);
          if (!now) throw new TaskRefusedError('gone', error);
          return gateway.saveReward({ familyId, reward: mergeReward(old, mine, rewardOf(rewardForm(family, now), family)), existing: { rewardId, expectedVersion: now.version } });
        }
      },
      {
        onSuccess: leave,
        onError: (error) => {
          const reason = error instanceof TaskRefusedError ? error.reason : null;
          if (reason !== 'gone') return setFailure(reason === 'tooManyRewards' ? t.rewards.full(MAX_REWARDS) : t.common.network);
          command.readAgain();
          snackbar({ text: t.rewards.gone });
          return leave();
        },
      },
    );
  };

  return (
    <FormShell
      title={reward ? t.rewards.edit : t.rewards.new}
      onBack={() => (dirty ? setLeaving(true) : leave())}
      onSubmit={save}
      dock={
        <ActionDock>
          <Button size="lg" type="submit" form="task-form" busy={command.isPending}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      <div className="tk-form" ref={root}>
        {failure ? (
          <Banner tone="danger" role="alert">
            {failure}
          </Banner>
        ) : null}
        <div className="tk-iconrow">
          <IconPicker icon={form.icon} glyphOf={rewardIcon} onChange={(icon) => change({ icon })} />
          <Field label={t.planner.name} value={form.title} maxLength={TITLE_MAX} placeholder={t.rewards.nameExample} error={errors.includes('title') ? t.planner.titleRequired : undefined} onChange={(e) => change({ title: e.target.value })} />
        </div>
        <Field
          label={t.rewards.cost}
          inputMode="numeric"
          value={form.cost}
          help={t.rewards.costHint}
          error={errors.includes('cost') ? t.rewards.costInvalid : undefined}
          onChange={(e) => change({ cost: e.target.value.trim() })}
        />
        <section className="tk-block" aria-label={t.rewards.validFor}>
          <h2 className="tk-block__title">{t.rewards.validFor}</h2>
          <MemberChips context={context} label={t.rewards.validFor} chosen={form.memberIds} error={errors.includes('members') ? t.taskForm.memberRequired : undefined} onChange={(memberIds) => change({ memberIds })} />
        </section>
        <LongText label={t.taskForm.description} value={form.description} max={DESCRIPTION_MAX} placeholder={t.rewards.descriptionExample} onChange={(description) => change({ description })} />
      </div>
      {leaving ? (
        <Dialog
          open
          title={t.planner.leaveTitle}
          body={t.taskForm.leaveBody}
          onClose={() => setLeaving(false)}
          actions={
            <>
              <Button variant="text" onClick={() => setLeaving(false)}>
                {t.planner.keepEditing}
              </Button>
              <Button variant="danger" onClick={leave}>
                {t.planner.leave}
              </Button>
            </>
          }
        />
      ) : null}
    </FormShell>
  );
}

/** `/tasks/rewards/new` and `/tasks/rewards/:rewardId/edit`. */
export function RewardPage() {
  const navigate = useNavigate();
  const { rewardId } = useParams();
  const context = useBoardContext();
  const rewards = useRewards(context.data);
  // The one the form opened with: the list is read again meanwhile, and its new version would let this form undo what
  // somebody else changed.
  const [opened, setOpened] = useState<Reward | undefined>(undefined);
  const reward = opened && opened.rewardId === rewardId ? opened : rewards.data?.rewards.find((r) => r.rewardId === rewardId);
  if (reward !== opened) setOpened(reward);

  // Only adults create and change rewards (RN-TAR-ESTRELA-008).
  if (context.data && !context.data.isAdult) return <Navigate to={REWARDS_PATH} replace />;
  if (context.data && !rewardId) return <RewardForm context={context.data} />;
  if (context.data && reward) return <RewardForm key={rewardId} context={context.data} reward={reward} />;
  if (rewards.isSuccess && !rewards.isFetching) return <Navigate to={REWARDS_PATH} replace />;
  return (
    <FormShell title={rewardId ? t.rewards.edit : t.rewards.new} onBack={() => void navigate(REWARDS_PATH, { replace: true })}>
      <NotLoaded context={context} reads={rewardId ? [rewards] : []} />
    </FormShell>
  );
}
