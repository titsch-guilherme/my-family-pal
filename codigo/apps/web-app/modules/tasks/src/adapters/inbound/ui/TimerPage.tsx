// Timer of a task (prototype Cronometro; RF-TAR-HABITO-004). It never marks the task by itself (RN-TAR-HABITO-010), and
// marking is the board's: this screen goes back to it with the task to mark.

import { ActionDock, ASSISTIVE_ONLY, Button, Screen, TopBar, iconButtonClass, useOnlineStatus, useReducedMotion, useSnackbar } from '@mfp/ui';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { useTasksDependencies } from '../../../di/tasks-dependencies.tsx';
import type { Occurrence } from '../../../domain/board.ts';
import { hasEnded, MINUTE_MS, shownMs, timerText, type TaskTimer } from '../../../domain/timer.ts';
import { Glyph, ICON } from './icons.tsx';
import { NotLoaded } from './star-parts.tsx';
import './tasks.css';
import { t } from './texts.ts';
import { keys, useBoardContext, useToday } from './use-board.ts';
import { useClock, useTimer } from './use-timer.tsx';
import { nameOf } from './view.ts';

export const timerPath = ({ seriesId, occurrenceKey }: Pick<TaskTimer, 'seriesId' | 'occurrenceKey'>) => `/tasks/${encodeURIComponent(seriesId)}/timer?${new URLSearchParams({ task: occurrenceKey })}`;

/** What the board receives to mark the task with its own messages and celebration. */
export interface MarkOnBoard {
  readonly mark: string;
}

/** Already done, or skipped: there is nothing left to time. */
const isOver = (o: Pick<Occurrence, 'state'>) => o.state === 'done' || o.state === 'skipped';
/** Of a day that is over: it is marked on its own day, and only a timer that crossed midnight gets here. */
const isOfPastDay = (o: Pick<Occurrence, 'state'>) => o.state === 'blank' || o.state === 'notDone';

const RING = 2 * Math.PI * 120;

interface DialProps {
  readonly time: string;
  readonly caption: string;
  /** What is left, from 0 to 1; `null` without a duration. */
  readonly left: number | null;
}

function Dial({ time, caption, left }: DialProps) {
  const plain = useReducedMotion() || left === null;
  return (
    <div className={plain ? 'tk-dial tk-dial--plain' : 'tk-dial'} role="timer" aria-live="off">
      {plain ? null : (
        <svg viewBox="0 0 260 260" aria-hidden="true">
          <circle cx="130" cy="130" r="120" />
          {left > 0 ? <circle cx="130" cy="130" r="120" strokeDasharray={`${left * RING} ${RING}`} /> : null}
        </svg>
      )}
      <div className="tk-dial__time">
        <strong>{time}</strong>
        <span>{caption}</span>
      </div>
    </div>
  );
}

/** `/tasks/:seriesId/timer?task=`. */
export function TimerPage() {
  const today = useToday();
  const { seriesId = '' } = useParams();
  const [params] = useSearchParams();
  const occurrenceKey = params.get('task') ?? '';
  const { gateway } = useTasksDependencies();
  const context = useBoardContext();
  const familyId = context.data?.familyId ?? '';
  const task = useQuery({ queryKey: keys.task(familyId, occurrenceKey, today), queryFn: ({ signal }) => gateway.getTask({ familyId, seriesId, occurrenceKey, today }, { signal }), enabled: familyId !== '' && occurrenceKey !== '' });
  const { timer: current, start, pause, resume, stop } = useTimer();
  const navigate = useNavigate();
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const timer = current?.occurrenceKey === occurrenceKey ? current : null;
  const running = timer !== null && timer.runningSince !== null;
  // A timer that has just started is ahead of the last look at the clock.
  const at = Math.max(useClock(running), timer?.runningSince ?? 0);

  const { data } = task;
  const title = data?.title ?? timer?.title;
  const durationMs = timer ? timer.durationMs : data?.durationMinutes ? data.durationMinutes * MINUTE_MS : null;
  const begin = () => title && start({ seriesId, occurrenceKey, title, durationMs });
  // With no time to choose there is nothing to wait for, unless it would end the timer of another task.
  const occurrence = data?.occurrence;
  const startsAlone = current === null && data !== undefined && durationMs === null && !(occurrence && (isOver(occurrence) || isOfPastDay(occurrence)));
  const started = useRef(false);
  useEffect(() => {
    // Once: "Parar" takes the timer away a moment before the screen leaves.
    if (!startsAlone || started.current) return;
    started.current = true;
    begin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startsAlone]);

  // Marked meanwhile, on another device. What was read before a change of this device does not count.
  const over = occurrence != null && !task.isFetching && isOver(occurrence);
  const counting = timer !== null;
  useEffect(() => {
    if (over && counting) stop();
  }, [over, counting, stop]);
  if (occurrenceKey === '' || over || (occurrence && !task.isFetching && !timer && isOfPastDay(occurrence))) return <Navigate to="/tasks" replace />;

  const ended = timer !== null && hasEnded(timer, at);
  const ms = timer ? shownMs(timer, at) : (durationMs ?? 0);
  const minutes = (durationMs ?? 0) / MINUTE_MS;
  const caption = ended ? t.timer.ended : timer && !running ? t.timer.paused : timer ? (durationMs === null ? t.timer.running : t.timer.left) : durationMs === null ? '' : minutes === 1 ? t.timer.minuteOne : t.timer.minutes(minutes);
  const lastMinute = durationMs !== null && durationMs > MINUTE_MS && ms <= MINUTE_MS;
  const announcement = !timer ? '' : ended ? t.timer.endedBody : lastMinute ? t.timer.lastMinute : t.timer.started;
  const leave = () => {
    stop();
    void navigate('/tasks');
  };
  const markDone = () => {
    const day = occurrence && isOfPastDay(occurrence) ? occurrence.date : null;
    if (online) void navigate(day ? `/tasks?${new URLSearchParams({ date: day })}` : '/tasks', { state: { mark: occurrenceKey } satisfies MarkOnBoard });
    else snackbar({ text: t.timer.offline });
  };

  const who = context.data && occurrence?.memberId ? nameOf(context.data, occurrence.memberId) : null;
  return (
    <Screen
      centered
      gap={4}
      dock={title ? <ActionDock>{timer ? <Button size="lg" onClick={markDone}>{t.timer.markDone}</Button> : <Button size="lg" onClick={begin}>{t.timer.start}</Button>}</ActionDock> : undefined}
      topBar={
        <TopBar
          title={title ?? t.timer.title}
          overline={[who, durationMs !== null && t.tasks.minutes(minutes)].filter(Boolean).join(' · ') || undefined}
          navigation={
            <Link to="/tasks" className={iconButtonClass('outline')} aria-label={t.common.back}>
              <Glyph d={ICON.back} />
            </Link>
          }
        />
      }
    >
      <p className={ASSISTIVE_ONLY} role="status">
        {announcement}
      </p>
      {title ? (
        <div className="tk-timer">
          <Dial time={timerText(ms, durationMs !== null)} caption={caption} left={durationMs === null ? null : ms / durationMs} />
          {ended ? (
            <Button variant="outline" onClick={leave}>
              {t.common.notNow}
            </Button>
          ) : timer ? (
            <div className="tk-row">
              <Button variant="outline" icon={<Glyph d={running ? ICON.pause : ICON.play} />} onClick={running ? pause : resume}>
                {running ? t.timer.pause : t.session.resume}
              </Button>
              <Button variant="outline" icon={<Glyph d={ICON.stop} />} onClick={durationMs === null ? leave : stop}>
                {t.assistant.stop}
              </Button>
            </div>
          ) : null}
          {ended ? <p className="tk-note">{t.timer.endedBody}</p> : !timer ? <p className="tk-note">{t.timer.optionalHint}</p> : running ? <p className="tk-note">{t.timer.keepsRunning}</p> : null}
        </div>
      ) : (
        <NotLoaded context={context} reads={[task]} />
      )}
    </Screen>
  );
}
