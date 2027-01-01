// Fields of the task form (prototype FormularioTarefa).

import { Avatar, Checkbox, Chip, DateField, Field, IconButton, ListItem, ListItemIcon, SegmentedControl, type DateFieldProps } from '@mfp/ui';
import { useState, type ReactNode } from 'react';
import { toggled } from '../../../domain/filter.ts';
import { chosenWeek, DAY_PARTS, DESCRIPTION_MAX, firstDates, maxInterval, monthDayOf, nextAfterDone, recurrenceOf, STARS_MAX, TITLE_MAX, withDate, withRepetition, type FormField, type TaskForm } from '../../../domain/task-form.ts';
import { MONTH_WEEKS, WEEKDAYS, type DelayUnit, type Weekday } from '../../../domain/task.ts';
import type { BoardContext } from '../../../domain/board.ts';
import { capital, dayText, fullDate, listText, monthWeekName, partText, recurrenceText, weekdayName } from './format.ts';
import { FieldError, IconPicker, LongText, MemberChips, Stepper } from './form-parts.tsx';
import { Glyph, ICON, taskIcon } from './icons.tsx';
import { t } from './texts.ts';
import { nameOf, toneOf } from './view.ts';

export interface FieldsProps {
  readonly context: BoardContext;
  readonly today: string;
  readonly form: TaskForm;
  /** Changing a task that exists: its repetition stays as it is when only the date moves. */
  readonly editing: boolean;
  /** Fields to point out, only after somebody tried to save. */
  readonly errors: ReadonlyArray<FormField>;
  readonly onChange: (changes: Partial<TaskForm>) => void;
}

const Block = ({ title, children }: { readonly title: string; readonly children: ReactNode }) => (
  <section className="tk-block" aria-label={title}>
    <h2 className="tk-block__title">{title}</h2>
    {children}
  </section>
);

export function TaskDate(props: Omit<DateFieldProps, 'labels' | 'shortcuts'> & { readonly emptyText?: string }) {
  const { emptyText, ...field } = props;
  const { inOneMonth, inMonths, noteNoFuture: _max, noteFutureOnly: _min, choose, ...labels } = t.datePicker;
  return <DateField {...field} shortcuts="none" labels={{ ...labels, choose: emptyText ?? choose, inMonths: (n) => (n === 1 ? inOneMonth : inMonths(n)) }} />;
}

/** A choice between ways of doing it: the first is `false`. */
function Either({ label, value, no, yes, onChange }: { readonly label: string; readonly value: boolean; readonly no: string; readonly yes: string; readonly onChange: (value: boolean) => void }) {
  return (
    <SegmentedControl<'no' | 'yes'>
      mode="pressed"
      label={label}
      value={value ? 'yes' : 'no'}
      items={[
        { id: 'no', label: no },
        { id: 'yes', label: yes },
      ]}
      onChange={(id) => onChange(id === 'yes')}
    />
  );
}

export const TitleAndIcon = ({ form, errors, onChange }: FieldsProps) => (
  <div className="tk-iconrow">
    <IconPicker icon={form.icon} glyphOf={(id) => taskIcon(id, form.type)} onChange={(icon) => onChange({ icon })} />
    <Field
      label={t.planner.name}
      value={form.title}
      maxLength={TITLE_MAX}
      placeholder={form.type === 'routine' ? t.taskForm.titleExample : undefined}
      error={errors.includes('title') ? t.planner.titleRequired : undefined}
      onChange={(e) => onChange({ title: e.target.value })}
    />
  </div>
);

const Members = ({ context, form, errors, onChange }: FieldsProps) => (
  <MemberChips
    context={context}
    label={t.planner.members}
    chosen={form.memberIds}
    error={errors.includes('members') ? t.taskForm.memberRequired : undefined}
    onChange={(memberIds) => onChange({ memberIds, ...(memberIds.length < 2 ? { rotates: false } : {}) })}
  />
);

/** The order of the turns, with the date of each first one (RF-TAR-CHORE-007). */
function Turns({ context, today, form, onChange }: FieldsProps) {
  const dates = form.repeats && !form.afterDone && form.date ? firstDates(form, form.memberIds.length) : [];
  const rule = recurrenceOf(form);
  const move = (from: number, to: number) => {
    const memberIds = [...form.memberIds];
    memberIds.splice(to, 0, ...memberIds.splice(from, 1));
    onChange({ memberIds });
  };
  return (
    <>
      <ol className="mfp-list">
        {form.memberIds.map((memberId, i) => {
          const name = nameOf(context, memberId);
          const day = dates[i];
          return (
            <li key={memberId}>
              <ListItem
                leading={<Avatar name={name} tone={toneOf(context, memberId)} />}
                title={`${i + 1}. ${name}`}
                meta={day && capital(dayText(day))}
                trailing={
                  <>
                    {i > 0 ? (
                      <IconButton type="button" label={t.taskForm.moveUp(name)} onClick={() => move(i, i - 1)}>
                        <Glyph d={ICON.up} />
                      </IconButton>
                    ) : null}
                    {i < form.memberIds.length - 1 ? (
                      <IconButton type="button" label={t.taskForm.moveDown(name)} onClick={() => move(i, i + 1)}>
                        <Glyph d={ICON.down} />
                      </IconButton>
                    ) : null}
                  </>
                }
              />
            </li>
          );
        })}
      </ol>
      {rule?.mode === 'scheduled' ? <p className="tk-note">{t.taskForm.turnPasses(recurrenceText(rule, form.date || today))}</p> : null}
    </>
  );
}

export function WhoDoes(props: FieldsProps) {
  const { context, today, form, onChange } = props;
  if (form.type === 'routine') {
    return (
      <Block title={t.agendas.whose}>
        <Members {...props} />
      </Block>
    );
  }
  const several = !form.open && form.memberIds.length > 1;
  return (
    <Block title={t.taskForm.whoDoes}>
      <Either label={t.taskForm.whoDoes} value={form.open} no={t.taskForm.chooseMembers} yes={t.taskForm.open} onChange={(open) => onChange({ open })} />
      {form.open ? <p className="tk-note">{t.taskForm.openHint}</p> : <Members {...props} />}
      {several ? (
        <Either
          label={t.taskForm.split}
          value={form.rotates}
          no={t.taskForm.oneEach}
          yes={t.taskForm.rotate}
          // Turns only exist in a task that repeats, and one that repeats has a date.
          onChange={(rotates) => onChange({ rotates, ...(rotates ? { repeats: true, date: form.date || today } : {}) })}
        />
      ) : null}
      {several && !form.rotates ? <p className="tk-note">{t.taskForm.oneEachHint(listText(form.memberIds.map((id) => nameOf(context, id))))}</p> : null}
      {several && form.rotates ? <Turns {...props} /> : null}
    </Block>
  );
}

const UNITS: ReadonlyArray<readonly [DelayUnit, () => string]> = [
  ['day', () => t.planner.unitDays],
  ['week', () => t.planner.unitWeeks],
  ['month', () => t.planner.unitMonths],
  ['year', () => t.planner.unitYears],
];

/** Every month: a weekday of one of its weeks, or a day by its number (RN-TAR-CHORE-016). */
function DayOfMonth({ today, form: { date, ...rest }, onChange }: FieldsProps) {
  // A template has no date: the ways are the ones of today.
  const form = { ...rest, date: date || today };
  const chosen = chosenWeek(form);
  const [typed, setTyped] = useState<string>();
  return (
    <>
      <Either label={t.planner.monthWay} value={form.monthBy === 'day'} no={t.planner.monthByWeek} yes={t.planner.monthByDay} onChange={(byDay) => onChange({ monthBy: byDay ? 'day' : 'week' })} />
      {form.monthBy === 'week' ? (
        <>
          <div className="tk-chips tk-chips--members" role="group" aria-label={t.planner.monthWeek}>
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
          value={typed ?? String(monthDayOf(form))}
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
  <div className="tk-weekdays" role="group" aria-label={t.planner.weekdays}>
    {WEEKDAYS.map((day) => (
      <button key={day} type="button" aria-pressed={chosen.includes(day)} aria-label={weekdayName(day, 'long')} onClick={() => onToggle(day)}>
        {weekdayName(day, 'short')}
      </button>
    ))}
  </div>
);

function Every(props: FieldsProps) {
  const { form, errors, onChange } = props;
  const units = form.type === 'routine' ? UNITS.slice(0, 2) : UNITS;
  return (
    <>
      <div className="tk-every">
        <Stepper label={t.planner.everyLabel} value={form.interval} min={1} max={maxInterval(form, form.unit)} less={t.planner.intervalLess} more={t.planner.intervalMore} onChange={(interval) => onChange({ interval })} />
        <SegmentedControl<DelayUnit>
          mode="pressed"
          label={t.goals.unit}
          value={form.unit}
          items={units.map(([id, label]) => ({ id, label: label() }))}
          onChange={(unit) => onChange({ unit, interval: Math.min(form.interval, maxInterval(form, unit)) })}
        />
      </div>
      {form.unit === 'week' && !form.afterDone ? (
        <div>
          <Weekdays chosen={form.weekdays} onToggle={(day) => onChange({ weekdays: toggled(form.weekdays, day) })} />
          {errors.includes('weekdays') ? <FieldError>{t.taskForm.weekdayRequired}</FieldError> : null}
        </div>
      ) : null}
      {form.unit === 'month' && !form.afterDone ? <DayOfMonth {...props} /> : null}
    </>
  );
}

function EndsOn({ today, form, errors, onChange }: FieldsProps) {
  return (
    <TaskDate
      label={t.planner.endsOn}
      optionalLabel={t.common.optional}
      emptyText={t.planner.noEnd}
      clearLabel={t.planner.noEnd}
      value={form.until}
      today={today}
      error={errors.includes('until') ? t.planner.endAfterDate(fullDate(form.date)) : undefined}
      onChange={(until) => onChange({ until })}
    />
  );
}

function PartsOfDay({ form, errors, onChange }: FieldsProps) {
  const label = { morning: t.planner.morning, afternoon: t.planner.afternoon, evening: t.planner.evening };
  return (
    <>
      <p className="tk-dayhead">{t.taskForm.partOfDay}</p>
      <div>
        <div className="tk-chips tk-chips--members" role="group" aria-label={t.taskForm.partsOfDay}>
          {DAY_PARTS.map((part) => (
            <Chip key={part} selected={form.dayParts.includes(part)} onClick={() => onChange({ dayParts: toggled(form.dayParts, part) })}>
              {label[part]}
            </Chip>
          ))}
        </div>
        {errors.includes('dayParts') ? <FieldError>{t.taskForm.partRequired}</FieldError> : null}
      </div>
    </>
  );
}

function RoutineWhen(props: FieldsProps) {
  const { today, form, onChange } = props;
  const parts = DAY_PARTS.filter((part) => form.dayParts.includes(part));
  return (
    <Block title={t.ops.when}>
      <Every {...props} />
      <PartsOfDay {...props} />
      <TaskDate label={t.taskForm.startsOn} value={form.date} today={today} onChange={(date) => date && onChange(withDate(form, date, props.editing))} />
      <EndsOn {...props} />
      <p className="tk-note">{t.taskForm.routineHint}</p>
      {form.memberIds.length > 1 && parts.length > 0 ? (
        <p className="tk-note">{parts.length === 2 && !parts.includes('afternoon') ? t.taskForm.eachMarksTwo : t.taskForm.eachMarks(listText(parts.map(partText)))}</p>
      ) : null}
    </Block>
  );
}

/** How a chore repeats, by the date or after it is done. */
function ChoreRule(props: FieldsProps) {
  const { form, onChange } = props;
  return (
    <>
      <Either
        label={t.taskForm.nextStarts}
        value={form.afterDone}
        no={t.taskForm.byDate}
        yes={t.taskForm.afterDone}
        onChange={(afterDone) => onChange({ afterDone, interval: Math.min(form.interval, maxInterval({ afterDone }, form.unit)) })}
      />
      {form.afterDone ? <Either label={t.taskForm.interval} value={!form.rightAway} no={t.taskForm.rightAway} yes={t.taskForm.afterAWhile} onChange={(later) => onChange({ rightAway: !later })} /> : null}
      {form.afterDone && form.rightAway ? null : <Every {...props} />}
    </>
  );
}

/** "Toda última terça-feira do mês.": the two ways of every month said in words. */
const everyMonthNote = (form: TaskForm, today: string): string | null => {
  const rule = form.repeats && form.unit === 'month' && !form.afterDone ? recurrenceOf({ ...form, date: form.date || today }) : null;
  return rule && `${capital(recurrenceText(rule, form.date || today))}.`;
};

function ChoreRepetition(props: FieldsProps) {
  const { today, form } = props;
  const [, second] = form.afterDone ? [] : firstDates(form, 2);
  const next = form.afterDone ? nextAfterDone(form, today) : null;
  return (
    <>
      <ChoreRule {...props} />
      {form.afterDone ? null : <EndsOn {...props} />}
      {second ? <p className="tk-note">{[everyMonthNote(form, today), t.taskForm.overdueUntil(dayText(second))].filter(Boolean).join(' ')}</p> : null}
      {next ? <p className="tk-note">{t.taskForm.ifDoneToday(fullDate(next))}</p> : null}
    </>
  );
}

const Hour = ({ form, onChange }: FieldsProps) => <Field type="time" label={t.taskForm.time} optionalLabel={t.common.optional} value={form.time} onChange={(e) => onChange({ time: e.target.value })} />;

function ChoreWhen(props: FieldsProps) {
  const { today, form, onChange } = props;
  return (
    <Block title={t.ops.when}>
      <div className="mfp-field-row">
        <TaskDate
          label={t.taskForm.date}
          {...(form.repeats ? {} : { optionalLabel: t.common.optional, clearLabel: t.tasks.noDate })}
          emptyText={t.tasks.noDate}
          value={form.date}
          today={today}
          onChange={(date) => onChange(withDate(form, date, props.editing))}
        />
        {form.date ? <Hour {...props} /> : null}
      </div>
      {form.date ? null : <p className="tk-note">{t.taskForm.noDateHint}</p>}
      {form.date && form.time ? (
        <Checkbox label={t.taskForm.remind} description={form.open ? t.taskForm.remindHintOpen : t.taskForm.remindHint} checked={form.reminder} onChange={(e) => onChange({ reminder: e.target.checked })} />
      ) : null}
      <Checkbox
        label={t.planner.repeat}
        checked={form.repeats}
        onChange={(e) => onChange(withRepetition(form, e.target.checked, today, props.editing))}
      />
      {form.repeats && form.date ? <ChoreRepetition {...props} /> : null}
    </Block>
  );
}

export const When = (props: FieldsProps) => (props.form.type === 'routine' ? <RoutineWhen {...props} /> : <ChoreWhen {...props} />);

const Description = ({ form, onChange }: FieldsProps) => <LongText label={t.taskForm.description} value={form.description} max={DESCRIPTION_MAX} onChange={(description) => onChange({ description })} />;

/** What a template of the task box keeps besides the title and the icon: no date and no members (RN-TAR-MODELO-001). */
export function TemplateFields(props: FieldsProps) {
  const { form, onChange } = props;
  const routine = form.type === 'routine';
  const monthly = everyMonthNote(form, props.today);
  return (
    <>
      <Block title={t.taskBox.kindAndRepeat}>
        <p className="tk-note">{t.taskBox.kindFixed(routine ? t.planner.routineKind : t.planner.choreKind)}</p>
        {routine ? (
          <>
            <Every {...props} />
            <PartsOfDay {...props} />
          </>
        ) : (
          <>
            <Checkbox label={t.planner.repeat} checked={form.repeats} onChange={(e) => onChange({ repeats: e.target.checked })} />
            {form.repeats ? <ChoreRule {...props} /> : null}
            {monthly ? <p className="tk-note">{monthly}</p> : null}
            <div className="mfp-field-row">
              <Hour {...props} />
            </div>
          </>
        )}
      </Block>
      <Block title={t.planner.details}>
        <Description {...props} />
      </Block>
      <p className="tk-note">{t.taskBox.editNote}</p>
    </>
  );
}

export function MoreOptions(props: FieldsProps) {
  const { form, errors, onChange } = props;
  const [open, setOpen] = useState(form.description !== '' || form.stars > 0 || form.duration !== '');
  if (!open) {
    return (
      <ListItem
        as="button"
        type="button"
        chevron
        leading={
          <ListItemIcon>
            <Glyph d={ICON.more} />
          </ListItemIcon>
        }
        title={t.planner.moreOptions}
        meta={t.taskForm.moreHint}
        onClick={() => setOpen(true)}
      />
    );
  }
  return (
    <Block title={t.planner.moreOptions}>
      <Description {...props} />
      <Stepper label={t.taskForm.stars} value={form.stars} min={0} max={STARS_MAX} less={t.taskForm.starsLess} more={t.taskForm.starsMore} help={t.taskForm.starsHint} onChange={(stars) => onChange({ stars })} />
      <Field
        label={t.taskForm.durationMinutes}
        optionalLabel={t.common.optional}
        unit="min"
        inputMode="numeric"
        value={form.duration}
        help={t.taskForm.durationHint}
        error={errors.includes('duration') ? t.taskForm.durationHint : undefined}
        onChange={(e) => onChange({ duration: e.target.value.trim() })}
      />
    </Block>
  );
}
