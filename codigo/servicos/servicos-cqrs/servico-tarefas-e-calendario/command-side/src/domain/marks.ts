// What people do with one occurrence: done, undone, skipped, taken. The state itself is never stored (ADR-0087).
import {
  activeMember,
  afterDelay,
  assertAdult,
  assertDate,
  canCompleteOn,
  CORRECTION_DAYS,
  daysBetween,
  detailsOf,
  holderOf,
  isDayCompleted,
  mayMark,
  occurrenceKey,
  occurrenceOf,
  OPEN,
  occurrencesOf,
  showOn,
  type Occurrence,
  type OccurrenceView,
  type TaskMark,
  type TaskSeries,
  type Window,
} from '@mfp/servico-tarefas-e-calendario-shared';
import { ConflictError, DomainError, ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import { move } from './stars.ts';
import type { Work } from './work.ts';

type Marked = Omit<TaskMark, 'version' | 'familyId'>;

/** The occurrence of a key, with what it read about it; 403 when the member may not touch it (RN-TAR-QUADRO-013). */
const find = (work: Work, window: Window, key: string): { o: Occurrence; mark: TaskMark | undefined } => {
  const mark = window.marks.get(key);
  const series = window.tasks.get(key.split('~')[0] as string);
  const o = series && occurrenceOf(series, window.directory, key, mark);
  if (!o) throw new NotFoundError('Esta tarefa não existe mais.', 'occurrence-not-found');
  if (!mayMark(work.actor, o, mark)) throw new ForbiddenError('O dependente só muda as próprias tarefas e as livres.', 'dependent-own-tasks-only');
  return { o, mark };
};

const save = (work: Work, o: Occurrence, mark: TaskMark | undefined, patch: Partial<Marked>): void => {
  const base: Marked = { kind: 'MARK', id: o.key, seriesId: o.series.id, completion: null, skip: null, claimedBy: null, previousLink: null, updatedBy: '', updatedAt: '' };
  work.put({ ...base, ...mark, ...patch, kind: 'MARK', updatedBy: work.actor.memberId, updatedAt: work.now });
};

/** The occurrence as the answer shows it, on the day it now belongs to. */
const answer = (work: Work, window: Window, o: Occurrence, day: string): OccurrenceView => showOn(o, day, work.window(window), work.actor);

/** Moves the chain to its next link, counted from the day this one was handled (RN-TAR-CHORE-011). */
export const advance = (work: Work, o: Occurrence, date: string): TaskMark['previousLink'] => {
  const { chain, series } = o;
  if (!chain || series.recurrence?.mode !== 'afterCompletion') return null;
  const next = { n: chain.link.n + 1, date: afterDelay(date, series.recurrence.delay) };
  work.put({ ...series, chain: { ...series.chain, [chain.slot]: next } });
  return chain.link;
};

/** Undoes the next link, if nobody did anything with it yet. */
const goBack = (work: Work, window: Window, o: Occurrence, previous: TaskMark['previousLink']): void => {
  const { chain, series } = o;
  if (!chain || !previous) return;
  const current = series.chain?.[chain.slot];
  if (current?.n !== previous.n + 1) throw new ConflictError('A próxima vez já foi feita ou pulada.', 'next-occurrence-handled');
  // A next one somebody had taken goes back to everyone: its key will be used again.
  const next = window.marks.get(occurrenceKey({ seriesId: series.id, date: current.date, link: current.n, memberId: chain.slot === OPEN ? null : o.memberId, dayPart: null }));
  if (next?.claimedBy) {
    work.put({ ...next, claimedBy: null, updatedBy: work.actor.memberId, updatedAt: work.now });
    // The projector only copies the marks an event names.
    work.emit('TaskOccurrenceClaimed', { occurrenceKey: next.id, memberId: null }, series.id);
  }
  work.put({ ...series, chain: { ...series.chain, [chain.slot]: previous } });
};

/** A chore that does not repeat leaves the list of active ones when everybody did theirs, and comes back if one is undone. */
export const settle = (work: Work, window: Window, series: TaskSeries): void => {
  if (series.recurrence) return;
  const { marks } = work.window(window);
  const all = occurrencesOf(series, window.directory, window.today, window.today, window.today);
  // Two members who mark theirs at the same moment: the second one has to see the first to know that nothing is left.
  for (const o of all) work.relyOn('MARK', o.key);
  const finished = all.every((o) => marks.get(o.key)?.completion);
  if (finished !== series.finished) work.put({ ...series, finished });
};

export interface CompleteInput {
  readonly occurrenceKey: string;
  readonly completedBy?: string;
  readonly date: string;
}

export interface CompleteResult {
  readonly occurrence: OccurrenceView;
  readonly alreadyDone: boolean;
  readonly starsEarned: number;
  readonly dayCompleted: boolean;
}

/** RF-TAR-QUADRO-005: the first mark wins; who comes second gets the current state, without an error. */
export const complete = (work: Work, window: Window, input: CompleteInput): CompleteResult => {
  const { o, mark } = find(work, window, input.occurrenceKey);
  const { actor } = work;
  const { completedBy, date } = input;
  if (completedBy !== undefined && completedBy !== actor.memberId) {
    if (actor.kind !== 'adult') throw new ForbiddenError('O dependente só marca por si mesmo.', 'dependent-own-tasks-only');
    activeMember(work.directory, completedBy);
  }
  if (mark?.completion) {
    // On an open chore already done, an adult may change who did it (RN-TAR-CHORE-012).
    const swap = o.memberId === null && actor.kind === 'adult' && completedBy !== undefined && completedBy !== mark.completion.countsFor;
    if (swap) {
      const completion = { ...mark.completion, countsFor: completedBy };
      save(work, o, mark, { completion });
      const { stars, label } = { stars: mark.starsEarned ?? 0, label: detailsOf(o).title };
      move(work, { memberId: mark.completion.countsFor, amount: -stars, kind: 'reversed', label });
      move(work, { memberId: completedBy, amount: stars, kind: 'earned', label });
      work.emit('TaskOccurrenceCompleted', { occurrenceKey: o.key, type: o.series.type, completedBy, completedAt: completion.completedAt }, o.series.id);
    }
    return { occurrence: answer(work, window, o, mark.completion.date), alreadyDone: !swap, starsEarned: swap ? (mark.starsEarned ?? 0) : 0, dayCompleted: false };
  }
  if (mark?.skip) throw new ConflictError('Esta tarefa foi pulada. Desfaça o pulo antes de marcar.', 'occurrence-skipped');
  assertDate(date, '/date');
  if (!canCompleteOn(o, window.marks, date, window.today)) {
    throw new DomainError('date-not-allowed', 'Esta tarefa não pode ser marcada nesse dia.', 422, [{ pointer: '/date', detail: 'not allowed for this occurrence' }]);
  }
  const countsFor = completedBy ?? holderOf(o, mark) ?? actor.memberId;
  const completedAt = work.now;
  const { stars, title } = detailsOf(o);
  save(work, o, mark, { completion: { countsFor, markedBy: actor.memberId, completedAt, date }, previousLink: advance(work, o, date), starsEarned: stars });
  move(work, { memberId: countsFor, amount: stars, kind: 'earned', label: title });
  settle(work, window, o.series);
  work.emit('TaskOccurrenceCompleted', { occurrenceKey: o.key, type: o.series.type, completedBy: countsFor, completedAt }, o.series.id);

  // Only today is celebrated, and the event goes out once per member and date (RN-TAR-QUADRO-018).
  const dayCompleted = date === window.today && isDayCompleted(work.window(window), countsFor);
  const dayId = `${date}~${countsFor}`;
  if (dayCompleted && !work.get('DAYDONE', dayId)) {
    work.put({ kind: 'DAYDONE', id: dayId, completedAt });
    work.emit('TaskDayCompleted', { memberId: countsFor, date }, o.series.id);
  }
  return { occurrence: answer(work, window, o, date), alreadyDone: false, starsEarned: stars, dayCompleted };
};

/** RF-TAR-QUADRO-005 C02: back to what it was before; undoing twice changes nothing. */
export const reopen = (work: Work, window: Window, key: string): { occurrence: OccurrenceView; starsReversed: number } => {
  const { o, mark } = find(work, window, key);
  if (!mark?.completion) return { occurrence: answer(work, window, o, window.today), starsReversed: 0 };
  const { date, countsFor } = mark.completion;
  // What the mark gave, even if the task is worth something else by now (RN-TAR-ESTRELA-002).
  const starsReversed = mark.starsEarned ?? 0;
  if (daysBetween(date, window.today) > CORRECTION_DAYS) throw new DomainError('date-not-allowed', 'Só dá para corrigir os últimos 7 dias.', 422);
  goBack(work, window, o, mark.previousLink);
  save(work, o, mark, { completion: null, previousLink: null, starsEarned: 0 });
  move(work, { memberId: countsFor, amount: -starsReversed, kind: 'reversed', label: detailsOf(o).title });
  settle(work, window, o.series);
  work.emit('TaskOccurrenceReopened', { occurrenceKey: key }, o.series.id);
  return { occurrence: answer(work, window, o, date), starsReversed };
};

/** RF-TAR-QUADRO-006: only a repeated task, and only an occurrence nobody handled and whose time did not end. */
export const skip = (work: Work, window: Window, key: string): { occurrence: OccurrenceView } => {
  assertAdult(work.actor);
  const { o, mark } = find(work, window, key);
  const { today } = window;
  if (!o.series.recurrence) throw new DomainError('not-recurring', 'Só dá para pular uma tarefa que se repete.', 422);
  if (mark?.skip) return { occurrence: answer(work, window, o, mark.skip.on) };
  if (mark?.completion) throw new ConflictError('Esta tarefa já foi feita.', 'occurrence-done');
  if (hasEnded(o, today)) throw new DomainError('occurrence-closed', 'Esta vez já passou.', 422);
  save(work, o, mark, { skip: { by: work.actor.memberId, on: today }, previousLink: advance(work, o, today) });
  work.emit('TaskOccurrenceSkipped', { occurrenceKey: key }, o.series.id);
  return { occurrence: answer(work, window, o, today) };
};

/** The day of a routine is over, or the next cycle of a chore started. */
export const hasEnded = (o: Occurrence, today: string): boolean =>
  o.series.type === 'routine' ? (o.date as string) < today : o.closesOn !== null && o.closesOn <= today;

/** RF-TAR-QUADRO-006 C02: a skip can be undone until another occurrence starts (RN-TAR-QUADRO-014). */
export const unskip = (work: Work, window: Window, key: string): { occurrence: OccurrenceView } => {
  assertAdult(work.actor);
  const { o, mark } = find(work, window, key);
  if (!mark?.skip) return { occurrence: answer(work, window, o, window.today) };
  if (hasEnded(o, window.today)) throw new ConflictError('Já começou outra vez desta tarefa.', 'next-occurrence-started');
  goBack(work, window, o, mark.previousLink);
  save(work, o, mark, { skip: null, previousLink: null });
  work.emit('TaskOccurrenceUnskipped', { occurrenceKey: key }, o.series.id);
  return { occurrence: answer(work, window, o, window.today) };
};

/**
 * RF-TAR-CHORE-005 C03, C04: takes an open chore, only this time, or gives it back. If somebody took it before, nothing
 * changes and the answer shows whose it is.
 */
export const claim = (work: Work, window: Window, key: string, release: boolean): { occurrence: OccurrenceView } => {
  const mark = window.marks.get(key);
  const series = window.tasks.get(key.split('~')[0] as string);
  const o = series && occurrenceOf(series, window.directory, key, mark);
  if (!o) throw new NotFoundError('Esta tarefa não existe mais.', 'occurrence-not-found');
  if (o.memberId !== null) throw new DomainError('not-open', 'Esta tarefa não é livre.', 422);
  if (mark?.completion || mark?.skip) throw new ConflictError('Esta tarefa já foi feita ou pulada.', 'occurrence-handled');
  if (hasEnded(o, window.today)) throw new DomainError('occurrence-closed', 'Esta vez já passou.', 422);
  const { memberId } = work.actor;
  const holder = mark?.claimedBy ?? null;
  if (release && holder !== null && holder !== memberId && work.actor.kind !== 'adult') {
    throw new ForbiddenError('Só quem pegou ou um adulto devolve a tarefa.', 'dependent-own-tasks-only');
  }
  const next = release ? null : (holder ?? memberId);
  if (next !== holder) {
    save(work, o, mark, { claimedBy: next });
    work.emit('TaskOccurrenceClaimed', { occurrenceKey: key, memberId: next }, o.series.id);
  }
  return { occurrence: answer(work, window, o, window.today) };
};
