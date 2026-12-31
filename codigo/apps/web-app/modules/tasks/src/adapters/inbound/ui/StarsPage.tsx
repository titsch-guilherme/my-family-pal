// Stars of a member: the balance, where each change came from and the adjustment by an adult (prototype Estrelas;
// RF-TAR-ESTRELA-003 and -006).

import { ActionDock, Button, EmptyState, Field, ListItem, ListItemIcon, Screen, SegmentedControl, Sheet, TopBar, iconButtonClass, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useTasksDependencies } from '../../../di/tasks-dependencies.tsx';
import { addDays, localDate, type BoardContext } from '../../../domain/board.ts';
import { ADJUST_MAX, balanceOf, REASON_MAX, waitingOf, type MemberStars, type RewardRequest, type StarLine } from '../../../domain/stars.ts';
import { Stepper } from './form-parts.tsx';
import { capital, shortDate } from './format.ts';
import { Glyph, ICON, rewardIcon } from './icons.tsx';
import { NotLoaded, numberText, rewardsPath } from './star-parts.tsx';
import './tasks.css';
import { t } from './texts.ts';
import { useBoardContext, useToday } from './use-board.ts';
import { useRewards, useStars, useStarsCommand } from './use-stars.ts';
import { nameOf } from './view.ts';
import { WhoseTasks } from './WhoseTasks.tsx';

const LINE_ICON = { earned: ICON.tasks, reversed: ICON.undo, redeemed: rewardIcon(null), adjusted: ICON.edit } as const;
const NOW_MS = 60_000;

function Balance({ context, stars: { memberId, balance, reserved } }: { readonly context: BoardContext; readonly stars: MemberStars }) {
  const one = Math.abs(balance) === 1;
  const own = memberId === context.memberId;
  const whose = !context.isAdult ? (one ? t.tasks.starWord : t.tasks.starsWord) : own ? (one ? t.stars.yourStarsOne : t.stars.yourStars) : (one ? t.stars.starsOfOne : t.stars.starsOf)(nameOf(context, memberId));
  const held = own ? (reserved === 1 ? t.stars.reservedInYoursOne : t.stars.reservedInYours(reserved)) : reserved === 1 ? t.stars.reservedInRequestOne : t.stars.reservedInRequest(reserved);
  return (
    <section className="tk-balance" aria-label={t.stars.balance}>
      <Glyph d={ICON.star} />
      <div>
        <p className="tk-balance__value">{numberText(balance)}</p>
        <p className="tk-balance__label">{reserved > 0 ? `${whose} · ${held}` : whose}</p>
      </div>
    </section>
  );
}

const Row = ({ icon, title, meta, amount }: { readonly icon: string; readonly title: string; readonly meta: string; readonly amount: string }) => (
  <li>
    <ListItem
      leading={
        <ListItemIcon>
          <Glyph d={icon} />
        </ListItemIcon>
      }
      title={title}
      meta={meta}
      trailing={<span className="tk-amount">{amount}</span>}
    />
  </li>
);

interface HistoryProps {
  readonly context: BoardContext;
  readonly today: string;
  readonly lines: ReadonlyArray<StarLine>;
  /** What the member asked for and waits for an answer: the stars are held, but nothing was spent yet. */
  readonly requests: ReadonlyArray<RewardRequest & { readonly icon: string | null }>;
}

function History({ context, today, lines, requests }: HistoryProps) {
  const { now } = useTasksDependencies();
  const when = (at: string): string => {
    const age = now().getTime() - Date.parse(at);
    if (age >= 0 && age < NOW_MS) return t.stars.now;
    const day = localDate(new Date(at));
    return day === today ? t.datePicker.today : day === addDays(today, -1) ? t.datePicker.yesterday : capital(shortDate(day));
  };
  const what = ({ kind, actorMemberId }: StarLine): string =>
    kind === 'earned' ? t.stars.taskDone : kind === 'reversed' ? t.stars.taskUnmarked : (kind === 'redeemed' ? t.stars.redeemedBy : t.stars.adjustedBy)(nameOf(context, actorMemberId));
  const rows = [
    ...requests.map((r) => ({ id: r.requestId, at: r.requestedAt, icon: rewardIcon(r.icon), title: r.title, meta: `${when(r.requestedAt)} · ${t.stars.requestWaiting}`, amount: r.cost === 1 ? t.stars.reservedOne : t.stars.reserved(r.cost) })),
    ...lines.map((line) => ({ id: line.entryId, at: line.at, icon: LINE_ICON[line.kind], title: line.label, meta: `${when(line.at)} · ${what(line)}`, amount: line.amount > 0 ? `+${line.amount}` : numberText(line.amount) })),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return (
    <>
      <h2 className="mfp-text-h3">{t.stars.history}</h2>
      <ul className="mfp-list tk-history" aria-label={t.stars.history}>
        {rows.map(({ id, at: _at, ...row }) => (
          <Row key={id} {...row} />
        ))}
      </ul>
    </>
  );
}

function Adjust({ context, memberId, onClose, onDone }: { readonly context: BoardContext; readonly memberId: string; readonly onClose: () => void; readonly onDone: (text: string) => void }) {
  const [way, setWay] = useState<'give' | 'take'>('give');
  const [amount, setAmount] = useState(1);
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const { run, attemptOf, isPending } = useStarsCommand(context);
  const name = nameOf(context, memberId);
  const give = way === 'give';
  const confirm = give ? (amount === 1 ? t.stars.giveConfirmOne : t.stars.giveConfirm(amount)) : amount === 1 ? t.stars.takeConfirmOne : t.stars.takeConfirm(amount);
  const save = () => {
    setTried(true);
    if (!reason.trim()) return;
    const change = { memberId, amount: give ? amount : -amount, reason: reason.trim() };
    const attempt = attemptOf(change.amount, change.reason);
    run({
      command: (gateway, familyId) => gateway.adjustStars({ familyId, attempt, ...change }),
      onDone: () => onDone(give ? (amount === 1 ? t.stars.gaveToastOne(name) : t.stars.gaveToast(name, amount)) : amount === 1 ? t.stars.tookToastOne(name) : t.stars.tookToast(name, amount)),
    });
  };
  return (
    <Sheet
      open
      title={t.stars.adjustOf(name)}
      closeLabel={t.common.close}
      dismissible={!isPending}
      onClose={onClose}
      actions={
        <Button busy={isPending} onClick={save}>
          {confirm}
        </Button>
      }
    >
      <div className="tk-form">
        <SegmentedControl<'give' | 'take'>
          mode="pressed"
          label={t.stars.whatToDo}
          value={way}
          items={[
            { id: 'give', label: t.stars.give },
            { id: 'take', label: t.stars.take },
          ]}
          onChange={setWay}
        />
        <Stepper label={t.stars.amount} value={amount} min={1} max={ADJUST_MAX} less={t.stars.less} more={t.stars.more} help={t.stars.amountHint} onChange={setAmount} />
        <Field
          label={t.stars.reason}
          value={reason}
          maxLength={REASON_MAX}
          placeholder={t.stars.reasonExample}
          error={tried && !reason.trim() ? t.stars.reasonRequired : undefined}
          onChange={(e) => setReason(e.target.value)}
        />
      </div>
    </Sheet>
  );
}

export function StarsPage() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const context = useBoardContext();
  const { data: family } = context;
  // A dependent sees only their own (RN-TAR-ESTRELA-007).
  const asked = params.get('member');
  const memberId = family?.isAdult && family.members.some((m) => m.memberId === asked) ? (asked as string) : (family?.memberId ?? '');
  const stars = useStars(family, memberId);
  const rewards = useRewards(family);
  const [adjusting, setAdjusting] = useState(false);
  const snackbar = useSnackbar();
  const adjusted = (text: string) => {
    setAdjusting(false);
    snackbar({ text });
  };

  const pages = stars.data?.pages;
  const lines = pages?.flatMap((page) => page.history ?? []) ?? [];
  const mine = pages?.[0] && balanceOf(pages[0].members, memberId);
  // Without the rewards the history still shows: only what waits is missing.
  const requests = rewards.data ? waitingOf(rewards.data).filter((r) => r.memberId === memberId).map((r) => ({ ...r, icon: rewards.data.rewards.find((x) => x.rewardId === r.rewardId)?.icon ?? null })) : [];

  return (
    <Screen
      centered
      gap={4}
      overlays={adjusting && family ? <Adjust context={family} memberId={memberId} onClose={() => setAdjusting(false)} onDone={adjusted} /> : undefined}
      dock={
        family && mine ? (
          <ActionDock>
            {family.isAdult ? (
              <Button size="lg" variant="outline" onClick={() => setAdjusting(true)}>
                {t.stars.adjust}
              </Button>
            ) : null}
            <Link to={rewardsPath(memberId)} className="mfp-button mfp-button--primary mfp-button--lg">
              {t.stars.seeRewards}
            </Link>
          </ActionDock>
        ) : undefined
      }
      topBar={
        <TopBar
          title={family && !family.isAdult ? t.stars.mine : t.stars.title}
          navigation={
            <Link to="/tasks" className={iconButtonClass('outline')} aria-label={t.common.back}>
              <Glyph d={ICON.back} />
            </Link>
          }
        />
      }
    >
      {family?.isAdult ? <WhoseTasks context={family} label={t.stars.whose} memberIds={family.members.map((m) => m.memberId)} member={memberId} onMember={(id) => setParams(id ? { member: id } : {}, { replace: true })} everybody={false} /> : null}
      {family && mine ? (
        <>
          <Balance context={family} stars={mine} />
          {mine.balance < 0 && lines.some((line) => line.kind === 'reversed') ? <p className="tk-note">{t.stars.negativeNote}</p> : null}
          {lines.length + requests.length === 0 ? <EmptyState illustration={<Glyph d={ICON.star} />} title={t.stars.emptyTitle} body={t.stars.emptyBody} /> : <History context={family} today={today} lines={lines} requests={requests} />}
          {stars.hasNextPage ? (
            <Button variant="outline" busy={stars.isFetchingNextPage} onClick={() => void stars.fetchNextPage()}>
              {t.foods.loadMore}
            </Button>
          ) : null}
        </>
      ) : (
        <NotLoaded context={context} reads={[stars]} />
      )}
    </Screen>
  );
}
