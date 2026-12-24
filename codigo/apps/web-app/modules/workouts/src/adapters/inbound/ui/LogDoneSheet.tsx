// "Registrar treino feito" of TreinosPlano (RF-SAU-TREINO-007 C04, C05): the workout done without the guided session,
// with its date, time and duration.

import { DateField, Field, Sheet } from '@mfp/ui';
import { uiLocale } from '@mfp/web-navigation';
import { useState } from 'react';
import { useLibraryUseCases } from '../../../di/workouts-dependencies.tsx';
import { QUICK_LOG_MAX_MINUTES, cycleAfterLog, instantOf, oldestLogDate, type QuickLog } from '../../../domain/quick-log.ts';
import type { Plan, Workout } from '../../../domain/workouts.ts';
import { t } from './texts.ts';

const clockOf = (at: Date): string => `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;

/** Mount it when the sheet opens: the date, the time and the id of the log are the ones of that moment. */
export function LogDoneSheet(props: {
  readonly workout: Workout;
  readonly plan: Plan | null;
  readonly nextPosition: number | null;
  /** Time a prototype state shows; otherwise, now. */
  readonly time?: string | undefined;
  readonly saving: boolean;
  readonly onLog: (log: QuickLog) => void;
  readonly onClose: () => void;
}) {
  const { workout } = props;
  const uc = useLibraryUseCases();
  const today = uc.today();
  const [initial] = useState(() => ({ sessionId: uc.newSessionId(), date: today, time: props.time ?? clockOf(new Date(uc.now())), minutes: String(workout.estimatedMinutes) }));
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [minutes, setMinutes] = useState(initial.minutes);
  const [tried, setTried] = useState(false);
  const oldest = oldestLogDate(today);
  // A typed date fills the field even out of the calendar's limits, and the field shows the error (DatePicker README).
  const dateOk = date >= oldest && date <= today;
  const at = instantOf(date, time);
  const timeOk = !!at && (!dateOk || at.getTime() <= uc.now());
  const amount = minutes.trim() === '' ? undefined : Number(minutes);
  const minutesOk = amount === undefined || (Number.isInteger(amount) && amount >= 1 && amount <= QUICK_LOG_MAX_MINUTES);
  const after = cycleAfterLog(props.plan, props.nextPosition, workout.workoutId);
  const d = t.datePicker;
  const submit = () => {
    setTried(true);
    if (!at || !dateOk || !timeOk || !minutesOk || props.saving) return;
    props.onLog({ sessionId: initial.sessionId, memberId: workout.memberId, workoutId: workout.workoutId, performedAt: at.toISOString(), ...(amount === undefined ? {} : { durationMinutes: amount }) });
  };
  return (
    <Sheet open title={t.workouts.logDoneTitle} onClose={props.onClose} closeLabel={t.common.close} unsaved={date !== initial.date || time !== initial.time || minutes !== initial.minutes}>
      <div className="tp-form">
        <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
          {after ? t.workouts.logDoneBodyCycle(workout.name, t.workouts.dayN(after.done + 1), t.workouts.dayN(after.next + 1)) : t.workouts.logDoneBody(workout.name)}
        </p>
        <div className="mfp-field__pair tp-when">
          {/* Always the sheet: this one scrolls and would cut the calendar that opens under the field. */}
          <DateField
            label={t.workouts.logDoneDate}
            value={date}
            onChange={setDate}
            today={today}
            min={oldest}
            max={today}
            shortcuts="record"
            presentation="sheet"
            locale={uiLocale()}
            labels={{
              choose: d.choose,
              today: d.today,
              yesterday: d.yesterday,
              inMonths: (n) => (n === 1 ? d.inOneMonth : d.inMonths(n)),
              use: d.use,
              previousMonth: d.previousMonth,
              nextMonth: d.nextMonth,
              previousYear: d.previousYear,
              nextYear: d.nextYear,
              chooseMonth: d.chooseMonth,
              typeDate: d.typeDate,
              calendar: d.calendar,
              mask: d.mask,
              invalid: d.invalid,
              dayToday: d.dayToday,
              noteMax: t.workouts.logDoneDateNote,
            }}
            {...(!dateOk ? { error: t.workouts.logDoneDateInvalid } : {})}
          />
          <Field label={t.workouts.logDoneTime} type="time" value={time} onChange={(e) => setTime(e.target.value)} {...(tried && !timeOk ? { error: t.workouts.logDoneTimeInvalid } : {})} />
        </div>
        <Field
          label={t.summary.duration}
          unit={t.health.unitMinutes}
          inputMode="numeric"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          help={t.workouts.logDoneDurationHelp}
          {...(tried && !minutesOk ? { error: t.workouts.logDoneDurationInvalid(QUICK_LOG_MAX_MINUTES) } : {})}
        />
        <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" aria-busy={props.saving || undefined} onClick={submit}>
          {t.workouts.logDoneAction}
        </button>
      </div>
    </Sheet>
  );
}
