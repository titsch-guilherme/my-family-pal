// Fields of the event form (prototype FormularioEvento).

import { Avatar, Button, Checkbox, Chip, DateField, Field, IconButton, ListItem, ListItemIcon, SegmentedControl, Sheet, type DateFieldProps } from '@mfp/ui';
import { useId, useState, type ReactNode } from 'react';
import type { FamilyContext } from '../../../domain/calendar.ts';
import { WEEKDAYS, type Weekday } from '../../../domain/dates.ts';
import { endsAfter, INTERVAL_MAX, LOCATION_MAX, NOTES_MAX, recurrenceOf, TITLE_MAX, withAllDay, withDate, withStart, type EventForm, type FormField, type RepeatUnit } from '../../../domain/event-form.ts';
import { REMINDERS, REMINDERS_MAX, type Reminder } from '../../../domain/event.ts';
import { toggled } from '../../../domain/filter.ts';
import { chosenDay, chosenWeek, MONTH_WEEKS } from '../../../domain/month-day.ts';
import { capital, fullDate, monthWeekName, recurrenceText, reminderText, weekdayName } from './format.ts';
import { Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';
import { toneOf } from './view.ts';

export interface FieldsProps {
  readonly context: FamilyContext;
  readonly today: string;
  readonly form: EventForm;
  /** Changing an event that exists: its weekdays stay as they are when the date moves. */
  readonly editing: boolean;
  /** Fields to point out, only after somebody tried to save. */
  readonly errors: ReadonlyArray<FormField>;
  readonly onChange: (changes: Partial<EventForm>) => void;
}

const Block = ({ title, children }: { readonly title: string; readonly children: ReactNode }) => (
  <section className="cal-block" aria-label={title}>
    <h2 className="cal-block__title">{title}</h2>
    {children}
  </section>
);

function EventDate({ emptyText, ...field }: Omit<DateFieldProps, 'labels' | 'shortcuts'> & { readonly emptyText?: string }) {
  const { inOneMonth, inMonths, noteNoFuture: _max, noteFutureOnly: _min, choose, ...labels } = t.datePicker;
  return <DateField {...field} shortcuts="none" labels={{ ...labels, choose: emptyText ?? choose, inMonths: (n) => (n === 1 ? inOneMonth : inMonths(n)) }} />;
}

export const Title = ({ form, errors, onChange }: FieldsProps) => (
  <Field
    label={t.planner.name}
    value={form.title}
    maxLength={TITLE_MAX}
    placeholder={t.eventForm.titleExample}
    error={errors.includes('title') ? t.planner.titleRequired : undefined}
    onChange={(e) => onChange({ title: e.target.value })}
  />
);

const UNITS: ReadonlyArray<readonly [RepeatUnit, () => string]> = [
  ['day', () => t.planner.unitDays],
  ['week', () => t.planner.unitWeeks],
  ['month', () => t.planner.unitMonths],
  ['year', () => t.planner.unitYears],
];

/** Every month: a weekday of one of its weeks, or a day by its number (RN-TAR-CHORE-016). */
function DayOfMonth({ form, onChange }: FieldsProps) {
  const chosen = chosenWeek(form, form.startDate);
  const [typed, setTyped] = useState<string>();
  return (
    <>
      <SegmentedControl<EventForm['monthBy']>
        mode="pressed"
        label={t.planner.monthWay}
        value={form.monthBy}
        items={[
          { id: 'week', label: t.planner.monthByWeek },
          { id: 'day', label: t.planner.monthByDay },
        ]}
        onChange={(monthBy) => onChange({ monthBy })}
      />
      {form.monthBy === 'week' ? (
        <>
          <div className="cal-chips cal-chips--members" role="group" aria-label={t.planner.monthWeek}>
            {MONTH_WEEKS.map((week) => (
              <Chip key={week} selected={chosen.week === week} onClick={() => onChange({ monthWeek: { week, weekday: chosen.weekday } })}>
                {monthWeekName(week)}
              </Chip>
            ))}
          </div>
          <Weekdays chosen={[chosen.weekday]} onToggle={(weekday) => onChange({ monthWeek: { week: chosen.week, weekday } })} />
        </>
      ) : (
        <Field
          label={t.planner.monthDay}
          inputMode="numeric"
          maxLength={2}
          value={typed ?? String(chosenDay(form, form.startDate))}
          help={t.planner.monthDayHint}
          onChange={(e) => {
            const day = Number(e.target.value.trim());
            setTyped(e.target.value);
            if (Number.isInteger(day) && day >= 1 && day <= 31) onChange({ monthDay: day });
          }}
          // What is not a day goes back to the last one that was.
          onBlur={() => setTyped(undefined)}
        />
      )}
    </>
  );
}

const Weekdays = ({ chosen, onToggle }: { readonly chosen: ReadonlyArray<Weekday>; readonly onToggle: (day: Weekday) => void }) => (
  <div className="cal-weekdays" role="group" aria-label={t.planner.weekdays}>
    {WEEKDAYS.map((day) => (
      <button key={day} type="button" aria-pressed={chosen.includes(day)} aria-label={weekdayName(day, 'long')} onClick={() => onToggle(day)}>
        {weekdayName(day, 'short')}
      </button>
    ))}
  </div>
);

function Repetition(props: FieldsProps) {
  const { today, form, editing, errors, onChange } = props;
  const { interval, unit, weekdays, until } = form;
  const monthly = unit === 'month' ? recurrenceOf(form) : null;
  return (
    <>
      <div className="cal-every">
        <div className="mfp-field" role="group" aria-label={t.planner.everyLabel}>
          <span className="mfp-field__label">{t.planner.everyLabel}</span>
          <div className="cal-stepper">
            <IconButton variant="outline" label={t.planner.intervalLess} disabled={interval <= 1} onClick={() => onChange({ interval: interval - 1 })}>
              <Glyph d={ICON.minus} />
            </IconButton>
            <span className="cal-stepper__value" aria-live="polite">
              {interval}
            </span>
            <IconButton variant="outline" label={t.planner.intervalMore} disabled={interval >= INTERVAL_MAX[unit]} onClick={() => onChange({ interval: interval + 1 })}>
              <Glyph d={ICON.plus} />
            </IconButton>
          </div>
        </div>
        <SegmentedControl<RepeatUnit>
          mode="pressed"
          label={t.goals.unit}
          value={unit}
          items={UNITS.map(([id, label]) => ({ id, label: label() }))}
          onChange={(next) => onChange({ unit: next, interval: Math.min(interval, INTERVAL_MAX[next]) })}
        />
      </div>
      {unit === 'week' ? (
        <div>
          <Weekdays chosen={weekdays} onToggle={(day) => onChange({ weekdays: toggled(weekdays, day) })} />
          {errors.includes('weekdays') ? (
            <p className="mfp-field__error cal-error" role="alert">
              <Glyph d={ICON.info} />
              <span>{t.taskForm.weekdayRequired}</span>
            </p>
          ) : null}
        </div>
      ) : null}
      {unit === 'month' ? <DayOfMonth {...props} /> : null}
      <EventDate
        label={t.planner.endsOn}
        optionalLabel={t.common.optional}
        emptyText={t.planner.noEnd}
        clearLabel={t.planner.noEnd}
        value={until}
        today={today}
        error={errors.includes('until') ? t.planner.endAfterDate(fullDate(endsAfter(form, editing))) : undefined}
        onChange={(day) => onChange({ until: day })}
      />
      {monthly ? <p className="cal-note">{capital(recurrenceText(monthly, form.startDate))}.</p> : null}
    </>
  );
}

export function When(props: FieldsProps) {
  const { today, form, editing, errors, onChange } = props;
  const { allDay } = form;
  const endError = errors.includes('end') ? t.eventForm.endAfterStart : undefined;
  return (
    <Block title={t.ops.when}>
      <Checkbox label={t.calendar.allDay} checked={allDay} onChange={(e) => onChange(withAllDay(form, e.target.checked))} />
      <div className="mfp-field-row">
        <EventDate label={t.planner.start} value={form.startDate} today={today} onChange={(day) => day && onChange(withDate(form, day, editing))} />
        {allDay ? null : (
          <Field type="time" required label={t.planner.startTime} value={form.startTime} error={errors.includes('start') ? t.eventForm.startTimeRequired : undefined} onChange={(e) => onChange(withStart(form, { startTime: e.target.value }))} />
        )}
      </div>
      <div className="mfp-field-row">
        <EventDate label={t.eventForm.end} value={form.endDate} today={today} error={allDay ? endError : undefined} onChange={(day) => day && onChange({ endDate: day })} />
        {allDay ? null : <Field type="time" required label={t.eventForm.endTime} value={form.endTime} error={endError} onChange={(e) => onChange({ endTime: e.target.value })} />}
      </div>
      <Checkbox label={t.planner.repeat} checked={form.repeats} onChange={(e) => onChange({ repeats: e.target.checked })} />
      {form.repeats ? <Repetition {...props} /> : null}
    </Block>
  );
}

export const Who = ({ context, form, onChange }: FieldsProps) => (
  <Block title={t.eventForm.who}>
    <div className="cal-chips cal-chips--members" role="group" aria-label={t.planner.participants}>
      {context.members.map(({ memberId, displayName }) => (
        <Chip key={memberId} selected={form.memberIds.includes(memberId)} icon={<Avatar size="sm" name={displayName} tone={toneOf(context, memberId)} />} onClick={() => onChange({ memberIds: toggled(form.memberIds, memberId) })}>
          {memberId === context.memberId ? t.nutrition.you : displayName}
        </Chip>
      ))}
    </div>
    <p className="cal-note">{t.eventForm.whoHint}</p>
  </Block>
);

/** Up to two, before the event (RN-TAR-LEMBRETE-002); one of the whole day has only the day before. */
export function Reminders({ form, onChange }: FieldsProps) {
  const [choosing, setChoosing] = useState(false);
  const { reminders } = form;
  const options: ReadonlyArray<Reminder> = form.allDay ? ['dayBeforeAt9'] : REMINDERS;
  const chosen = options.filter((r) => reminders.includes(r));
  return (
    <>
      <ListItem
        as="button"
        type="button"
        chevron
        leading={
          <ListItemIcon>
            <Glyph d={ICON.bell} />
          </ListItemIcon>
        }
        title={t.eventForm.reminder}
        meta={chosen.length > 0 ? chosen.map(reminderText).join(' · ') : t.eventForm.noReminder}
        onClick={() => setChoosing(true)}
      />
      <Sheet
        open={choosing}
        unsaved={false}
        title={t.reminders.title}
        closeLabel={t.common.close}
        onClose={() => setChoosing(false)}
        actions={<Button onClick={() => setChoosing(false)}>{t.common.done}</Button>}
      >
        <p className="cal-note">{t.eventForm.remindersHint}</p>
        <div className="cal-checks">
          {options.map((reminder) => {
            const on = chosen.includes(reminder);
            return <Checkbox key={reminder} label={reminderText(reminder)} checked={on} disabled={!on && chosen.length >= REMINDERS_MAX} onChange={() => onChange({ reminders: toggled(chosen, reminder) })} />;
          })}
        </div>
      </Sheet>
    </>
  );
}

export function Details({ form, onChange }: FieldsProps) {
  const id = useId();
  return (
    <Block title={t.planner.details}>
      <Field label={t.eventForm.place} optionalLabel={t.common.optional} placeholder={t.eventForm.placeExample} maxLength={LOCATION_MAX} value={form.location} onChange={(e) => onChange({ location: e.target.value })} />
      <div className="mfp-field">
        <label className="mfp-field__label" htmlFor={id}>
          {t.planner.notes}
          <span className="mfp-field__optional"> {t.common.optional}</span>
        </label>
        <textarea className="mfp-field__input" id={id} rows={2} maxLength={NOTES_MAX} aria-describedby={`${id}-count`} value={form.notes} onChange={(e) => onChange({ notes: e.target.value })} />
        <p className="mfp-field__help" id={`${id}-count`}>
          {t.taskForm.charCount(form.notes.length, NOTES_MAX)}
        </p>
      </div>
    </Block>
  );
}
