// Rewards of the family: what each one costs, who can have it already, the redemption by an adult and the request of a
// dependent (prototype Recompensas; RF-TAR-ESTRELA-004 and -005).

import { ActionDock, Avatar, Banner, Button, Dialog, EmptyState, IconButton, ListItem, ListItemIcon, Screen, Sheet, TopBar, iconButtonClass, useSnackbar } from '@mfp/ui';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { localDate, type BoardContext } from '../../../domain/board.ts';
import { balanceOf, isFor, lastDeclined, waitingOf, type MemberStars, type Reward, type RewardRequest } from '../../../domain/stars.ts';
import { clockTime, listText, shortDate } from './format.ts';
import { Glyph, ICON, rewardIcon } from './icons.tsx';
import { GiftIcon, RequestNotice } from './RequestNotice.tsx';
import { NotLoaded, REWARDS_PATH, StarCount, starsPath } from './star-parts.tsx';
import './tasks.css';
import { t } from './texts.ts';
import { useBoardContext, useToday } from './use-board.ts';
import { useBalances, useRewards, useStarsCommand } from './use-stars.ts';
import { nameOf, toneOf } from './view.ts';
import { WhoseTasks } from './WhoseTasks.tsx';

const missingText = (n: number): string => (n === 1 ? t.rewards.missingOne : t.rewards.missing(n));

interface CardProps {
  readonly context: BoardContext;
  readonly reward: Reward;
  readonly stars: MemberStars;
  readonly waiting: boolean;
  readonly onOptions: () => void;
  readonly onRedeem: () => void;
}

function RewardCard({ context, reward, stars, waiting, onOptions, onRedeem }: CardProps) {
  const { title, icon, cost, memberIds } = reward;
  const { isAdult, members } = context;
  const missing = cost - stars.balance;
  // In the order of the family, whatever the order they were chosen in.
  const names = memberIds && members.filter((m) => memberIds.includes(m.memberId)).map((m) => m.displayName);
  return (
    <article className="tk-reward" aria-label={title}>
      <div className="tk-reward__top">
        <ListItemIcon>
          <Glyph d={rewardIcon(icon)} />
        </ListItemIcon>
        <div className="tk-reward__id">
          <h3>{title}</h3>
          <span className="mfp-task-item__meta">
            <StarCount count={cost} />
            <span>{names ? listText(names) : t.foods.all}</span>
          </span>
        </div>
        {isAdult ? (
          <IconButton label={t.taskBox.optionsOf(title)} onClick={onOptions}>
            <Glyph d={ICON.more} />
          </IconButton>
        ) : null}
      </div>
      {/* One that is not for the chosen member stays in the list, to be changed. */}
      {!isFor(reward, stars.memberId) ? null : (
        <div className="tk-reward__foot">
          <p>{waiting ? t.rewards.waiting : missing > 0 ? missingText(missing) : t.rewards.canRedeem}</p>
          {waiting ? null : (
            <Button variant="secondary" size="sm" disabled={missing > 0} onClick={onRedeem}>
              {isAdult ? t.rewards.redeem : t.rewards.ask}
            </Button>
          )}
        </div>
      )}
    </article>
  );
}

interface AskProps {
  readonly context: BoardContext;
  readonly reward: Reward;
  readonly onClose: () => void;
}

function Confirm({ title, body, confirm, danger = false, busy, onConfirm, onClose }: { readonly title: string; readonly body: string; readonly confirm: string; readonly danger?: boolean; readonly busy: boolean; readonly onConfirm: () => void; readonly onClose: () => void }) {
  return (
    <Dialog
      open
      dismissible={!busy}
      title={title}
      body={body}
      onClose={onClose}
      actions={
        <>
          <Button variant="text" disabled={busy} onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} busy={busy} onClick={onConfirm}>
            {confirm}
          </Button>
        </>
      }
    />
  );
}

/** Redeems it or, for a dependent, asks for it. The stars that changed on another device are said, and nothing is spent. */
function Redeem({ context, reward, stars, onClose }: AskProps & { readonly stars: MemberStars }) {
  const { run, attemptOf, isPending } = useStarsCommand(context);
  const snackbar = useSnackbar();
  // What the service said there is, because the reading that follows the refusal can still be behind.
  const [short, setShort] = useState<{ readonly balance: number | undefined } | null>(null);
  const { memberId } = stars;
  const balance = short?.balance ?? stars.balance;
  const { rewardId, title, cost } = reward;
  const name = nameOf(context, memberId);
  const missing = cost - balance;
  const say = (text: string) => {
    onClose();
    snackbar({ text });
  };
  const redeem = () => {
    const attempt = attemptOf(cost);
    return run({
      command: (gateway, familyId) => gateway.redeemReward({ familyId, attempt, rewardId, memberId, expectedCost: cost }),
      onDone: ({ balance: left }) => {
        if (!context.isAdult) return onClose();
        return say(left === 1 ? t.rewards.redeemedToastOne(name) : t.rewards.redeemedToast(name, left));
      },
      onRefused: ({ reason, balance: left }) => {
        if (reason === 'notEnoughStars') setShort({ balance: left });
        else if (reason === 'costChanged') say(t.rewards.costChanged);
        else if (reason === 'membersChanged') say(t.rewards.membersChanged);
        else if (reason === 'gone') say(t.rewards.gone);
        // Asked for on another device: the card says that it waits.
        else if (reason === 'alreadyAsked') onClose();
        else return false;
        return true;
      },
    });
  };
  if (short && missing > 0) {
    return (
      <Dialog
        open
        title={t.rewards.notEnoughTitle}
        body={missing === 1 ? t.rewards.notEnoughBodyOne(name, balance, title) : t.rewards.notEnoughBody(name, balance, missing, title)}
        onClose={onClose}
        actions={<Button onClick={onClose}>{t.common.gotIt}</Button>}
      />
    );
  }
  const one = cost === 1;
  return context.isAdult ? (
    <Confirm
      title={t.rewards.redeemTitle(name)}
      body={one ? t.rewards.redeemBodyOne(title, name, balance, balance - cost) : t.rewards.redeemBody(title, cost, name, balance, balance - cost)}
      confirm={t.rewards.redeem}
      busy={isPending}
      onConfirm={redeem}
      onClose={onClose}
    />
  ) : (
    <Confirm title={t.rewards.askTitle(title)} body={one ? t.rewards.askBodyOne : t.rewards.askBody(cost, balance)} confirm={t.rewards.ask} busy={isPending} onConfirm={redeem} onClose={onClose} />
  );
}

function DeleteReward({ context, reward, onClose }: AskProps) {
  const { run, isPending } = useStarsCommand(context);
  const remove = () =>
    run({
      command: (gateway, familyId) => gateway.deleteReward({ familyId, rewardId: reward.rewardId }),
      onDone: onClose,
      // Somebody deleted it first: it is out of the list all the same.
      onRefused: ({ reason }) => {
        if (reason === 'gone') onClose();
        return reason === 'gone';
      },
    });
  return <Confirm danger title={t.planner.deleteItemTitle(reward.title)} body={t.rewards.deleteBody} confirm={t.common.delete} busy={isPending} onConfirm={remove} onClose={onClose} />;
}

function Options({ reward, onDelete, onClose }: { readonly reward: Reward; readonly onDelete: () => void; readonly onClose: () => void }) {
  const navigate = useNavigate();
  const row = (icon: string, title: string, onSelect: () => void, meta?: string, danger = false): ReactNode => (
    <li>
      <ListItem
        as="button"
        type="button"
        className={danger ? 'tk-danger' : undefined}
        leading={
          <ListItemIcon>
            <Glyph d={icon} />
          </ListItemIcon>
        }
        title={title}
        meta={meta}
        onClick={onSelect}
      />
    </li>
  );
  return (
    <Sheet open title={reward.title} closeLabel={t.common.close} onClose={onClose}>
      <ul className="mfp-list">
        {row(ICON.edit, t.common.edit, () => void navigate(`${REWARDS_PATH}/${encodeURIComponent(reward.rewardId)}/edit`), t.rewards.editNote)}
        {row(ICON.trash, t.common.delete, onDelete, undefined, true)}
      </ul>
    </Sheet>
  );
}

/** What was asked for, to accept or decline (RF-TAR-ESTRELA-005 C03). */
function Requests({ context, today, requests, members, onAnswered }: { readonly context: BoardContext; readonly today: string; readonly requests: ReadonlyArray<RewardRequest>; readonly members: ReadonlyArray<MemberStars>; readonly onAnswered: () => void }) {
  const { run, isPending } = useStarsCommand(context);
  const snackbar = useSnackbar();
  const decide = ({ requestId, memberId, cost }: RewardRequest, decision: 'accept' | 'decline') => {
    const name = nameOf(context, memberId);
    // The stars of the request are already out of the balance.
    const { balance, reserved } = balanceOf(members, memberId);
    run({
      command: (gateway, familyId) => gateway.decideRequest({ familyId, requestId, decision }),
      onDone: () => {
        onAnswered();
        snackbar({
          text:
            decision === 'accept' ? (balance === 1 ? t.rewards.acceptedToastOne(name) : t.rewards.acceptedToast(name, balance)) : cost === 1 ? t.rewards.declinedToastOne(name) : t.rewards.declinedToast(cost, name),
        });
      },
      onRefused: ({ reason, balance: left = balance }) => {
        if (reason === 'alreadyAnswered') snackbar({ text: t.rewards.answered });
        // A task undone after the request took the stars it counted on.
        else if (reason === 'notEnoughStars') snackbar({ text: `${t.rewards.notEnoughTitle}. ${missingText(Math.max(1, cost - left - reserved))}.` });
        else return false;
        return true;
      },
    });
  };
  const asked = ({ memberId, requestedAt }: RewardRequest): string => {
    const day = localDate(new Date(requestedAt));
    const name = nameOf(context, memberId);
    return day === today ? t.rewards.requestedAt(name, clockTime(requestedAt)) : t.rewards.requestedOn(name, shortDate(day));
  };
  return (
    <>
      <h2 className="mfp-text-h3">{t.rewards.requests}</h2>
      {requests.map((request) => (
        <article key={request.requestId} className="tk-reward" aria-label={request.title}>
          <div className="tk-reward__top">
            <Avatar name={nameOf(context, request.memberId)} tone={toneOf(context, request.memberId)} />
            <div className="tk-reward__id">
              <h3>{request.title}</h3>
              <span className="mfp-task-item__meta">
                <StarCount count={request.cost} />
                <span>{asked(request)}</span>
              </span>
            </div>
          </div>
          <div className="mfp-dialog__actions">
            <Button variant="outline" disabled={isPending} onClick={() => decide(request, 'decline')}>
              {t.rewards.decline}
            </Button>
            <Button variant="secondary" disabled={isPending} onClick={() => decide(request, 'accept')}>
              {t.rewards.accept}
            </Button>
          </div>
        </article>
      ))}
    </>
  );
}

/** `memberId`: whose stars. The member on screen can follow the first request, which somebody else may answer meanwhile. */
type Asking = { readonly kind: 'options' | 'delete' | 'redeem'; readonly rewardId: string; readonly memberId: string };

export function RewardsPage() {
  const today = useToday();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const context = useBoardContext();
  const { data: family } = context;
  const rewards = useRewards(family);
  const balances = useBalances(family);
  const [asking, setAsking] = useState<Asking | null>(null);

  const answering = family?.isAdult === true && params.has('requests');
  const waiting = rewards.data ? waitingOf(rewards.data) : [];
  const asked = params.get('member') ?? (answering ? waiting[0]?.memberId : undefined);
  const memberId = family?.isAdult && family.members.some((m) => m.memberId === asked) ? (asked as string) : (family?.memberId ?? '');
  const loaded = family && rewards.data && balances.data;
  const stars = balanceOf(balances.data?.members ?? [], memberId);
  const isWaiting = ({ rewardId }: Reward) => family?.isAdult === false && waiting.some((r) => r.rewardId === rewardId);
  // What the dependent asked for comes first.
  const list = rewards.data?.rewards.toSorted((a, b) => Number(isWaiting(b)) - Number(isWaiting(a))) ?? [];
  const declined = family && !family.isAdult && rewards.data ? lastDeclined(rewards.data) : undefined;
  // Read from the list every time: a reward that changed or was deleted meanwhile shows as it is.
  const chosen = asking && rewards.data?.rewards.find((r) => r.rewardId === asking.rewardId);
  const close = () => setAsking(null);
  // The answered requests keep the member that was on screen.
  const choose = (id: string | null) => setParams({ ...(id ? { member: id } : {}), ...(answering && waiting.length > 0 ? { requests: '1' } : {}) }, { replace: true });

  const overlay =
    family && chosen ? (
      asking.kind === 'options' ? (
        <Options reward={chosen} onDelete={() => setAsking({ ...asking, kind: 'delete' })} onClose={close} />
      ) : asking.kind === 'delete' ? (
        <DeleteReward context={family} reward={chosen} onClose={close} />
      ) : (
        <Redeem context={family} reward={chosen} stars={balanceOf(balances.data?.members ?? [], asking.memberId)} onClose={close} />
      )
    ) : undefined;

  return (
    <Screen
      centered
      gap={4}
      overlays={overlay}
      dock={
        family?.isAdult && loaded ? (
          <ActionDock>
            <Button size="lg" onClick={() => void navigate(`${REWARDS_PATH}/new`)}>{t.rewards.new}</Button>
          </ActionDock>
        ) : undefined
      }
      topBar={
        <TopBar
          title={t.rewards.title}
          navigation={
            <Link to={family && !family.isAdult ? starsPath(memberId) : '/tasks'} className={iconButtonClass('outline')} aria-label={t.common.back}>
              <Glyph d={ICON.back} />
            </Link>
          }
        />
      }
    >
      {!loaded ? (
        <NotLoaded context={context} reads={[rewards, balances]} />
      ) : (
        <>
          {family.isAdult && waiting.length > 0 ? (
            answering ? (
              <Requests context={family} today={today} requests={waiting} members={balances.data.members} onAnswered={() => choose(memberId)} />
            ) : (
              <RequestNotice context={family} requests={waiting} />
            )
          ) : null}
          {declined ? <Banner icon={<GiftIcon />}>{declined.cost === 1 ? t.rewards.yourDeclinedOne(declined.title) : t.rewards.yourDeclined(declined.title, declined.cost)}</Banner> : null}
          {list.length === 0 ? (
            <EmptyState illustration={<Glyph d={rewardIcon(null)} />} title={t.rewards.emptyTitle} body={t.rewards.emptyBody} />
          ) : (
            <>
              {family.isAdult ? <WhoseTasks context={family} label={t.rewards.forWhom} memberIds={family.members.map((m) => m.memberId)} member={memberId} onMember={choose} everybody={false} /> : null}
              <p className="tk-note tk-sum">
                <StarCount count={stars.balance} />
                {memberId === family.memberId ? t.rewards.yourBalance : t.rewards.balanceOf(nameOf(family, memberId))}
                {!family.isAdult && stars.reserved > 0 ? ` · ${stars.reserved === 1 ? t.stars.reservedOne : t.stars.reserved(stars.reserved)}` : null}
              </p>
              <div className="tk-rewards">
                {list.map((reward) => (
                  <RewardCard
                    key={reward.rewardId}
                    context={family}
                    reward={reward}
                    stars={stars}
                    waiting={isWaiting(reward)}
                    onOptions={() => setAsking({ kind: 'options', rewardId: reward.rewardId, memberId })}
                    onRedeem={() => setAsking({ kind: 'redeem', rewardId: reward.rewardId, memberId })}
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </Screen>
  );
}
