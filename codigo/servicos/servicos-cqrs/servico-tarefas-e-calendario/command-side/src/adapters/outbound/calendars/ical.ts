// Events of an iCalendar file (RFC 5545), as published by iCloud, Outlook, Google, schools and teams. The file comes from
// anybody, so what cannot be understood is left out, and the work is limited (`Budget`). Only what the family sees is
// read: attendees and attachments never leave this module (RN-TAR-AGENDA-007).
import { instantOf, iso, isTimeZone, wallClock, type EventWhen } from '@mfp/servico-tarefas-e-calendario-shared';
import { SourceError, type SourceEvent } from '../../../ports/calendar-source.ts';
import { Budget, BudgetError, daysOfRule, parseRule } from './rrule.ts';

const DAY = 86_400_000;
/** The last day a date of the calendar may have: a file may ask for an end far after it. */
const LAST = Date.parse('9999-12-31T00:00:00Z');
/** RNF-SEG-022. */
const MAX_EVENTS = 5000;
/** Days looked at in the repetitions of a whole file. */
const STEPS = 2_000_000;
/** Times in the repetitions of a whole file: each one costs a change of time zone. */
const MAX_TIMES = 100_000;

interface Property {
  readonly name: string;
  readonly params: ReadonlyMap<string, string>;
  readonly value: string;
}
interface Component {
  readonly name: string;
  readonly props: Property[];
  readonly children: Component[];
}

const property = (line: string): Property | undefined => {
  // The first `:` outside quotes ends the parameters.
  let quoted = false;
  let end = -1;
  const cuts: number[] = [];
  for (let i = 0; i < line.length && end < 0; i += 1) {
    const c = line[i];
    if (c === '"') quoted = !quoted;
    else if (!quoted && c === ';') cuts.push(i);
    else if (!quoted && c === ':') end = i;
  }
  if (end <= 0) return undefined;
  const pieces = [...cuts, end].map((cut, i) => line.slice(i === 0 ? 0 : (cuts[i - 1] as number) + 1, cut));
  const params = new Map(
    pieces.slice(1).map((piece) => {
      const at = piece.indexOf('=');
      return [piece.slice(0, at).toUpperCase(), piece.slice(at + 1).replace(/^"|"$/g, '')] as const;
    }),
  );
  return { name: (pieces[0] as string).toUpperCase(), params, value: line.slice(end + 1) };
};

const parse = (text: string): Component => {
  const root: Component = { name: '', props: [], children: [] };
  const open: Component[] = [root];
  for (const line of text.replace(/^\uFEFF/, '').replace(/\r?\n[ \t]/g, '').split(/\r?\n|\r/)) {
    const prop = line === '' ? undefined : property(line);
    const top = open.at(-1) as Component;
    if (prop?.name === 'BEGIN') {
      const child: Component = { name: prop.value.trim().toUpperCase(), props: [], children: [] };
      top.children.push(child);
      open.push(child);
    } else if (prop?.name === 'END') {
      if (open.length > 1) open.pop();
    } else if (prop) top.props.push(prop);
  }
  return root;
};

const one = (component: Component, name: string): Property | undefined => component.props.find((p) => p.name === name);
const all = (component: Component, name: string): Property[] => component.props.filter((p) => p.name === name);
const unescape = (value: string): string => value.replace(/\\([\\;,nN])/g, (_, c: string) => (c === 'n' || c === 'N' ? '\n' : c));
const textOf = (component: Component, name: string): string | null => unescape(one(component, name)?.value ?? '').trim() || null;

/** A time as written: what the clock shows, as if it were UTC, and where that clock is. */
interface Written {
  readonly wall: number;
  readonly dateOnly: boolean;
  readonly zone: Zone;
}
/** From the clock on the wall to the instant, and back. */
interface Zone {
  readonly toInstant: (wall: number) => number;
  readonly toWall: (instant: number) => number;
}
const UTC: Zone = { toInstant: (wall) => wall, toWall: (instant) => instant };
const named = (timeZone: string): Zone => ({ toInstant: (wall) => instantOf(wall, timeZone), toWall: (instant) => wallClock(instant, timeZone) });

const wallOf = (value: string): { readonly wall: number; readonly dateOnly: boolean; readonly utc: boolean } | undefined => {
  const match = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(value.trim());
  if (!match) return undefined;
  const [, y, m, d, h = '0', min = '0', s = '0', z] = match;
  const wall = Date.parse(`${y}-${m}-${d}T00:00:00Z`) + (Number(h) * 3600 + Number(min) * 60 + Math.min(59, Number(s))) * 1000;
  return Number.isNaN(wall) ? undefined : { wall, dateOnly: match[4] === undefined, utc: z === 'Z' };
};

const untilOf = (rule: string): string => /(?:^|;)UNTIL=([^;]+)/i.exec(rule)?.[1] ?? '';

const offsetOf = (value: string | undefined): number | undefined => {
  const match = /^([+-])(\d{2})(\d{2})(\d{2})?$/.exec(value?.trim() ?? '');
  return match ? (match[1] === '-' ? -1 : 1) * (Number(match[2]) * 3600 + Number(match[3]) * 60 + Number(match[4] ?? 0)) * 1000 : undefined;
};

/** A zone described in the file itself: the last change of the clock before a time decides (RFC 5545, 3.6.5). */
const described = (definition: Component, budget: Budget): Zone => {
  const changes = definition.children.flatMap((part) => {
    const start = wallOf(one(part, 'DTSTART')?.value ?? '');
    const from = offsetOf(one(part, 'TZOFFSETFROM')?.value);
    const to = offsetOf(one(part, 'TZOFFSETTO')?.value);
    const rule = one(part, 'RRULE')?.value ?? '';
    return start && from !== undefined && to !== undefined
      ? [{ start: start.wall, from, to, rule: parseRule(rule), until: wallOf(untilOf(rule))?.wall ?? Infinity, extra: all(part, 'RDATE').flatMap((p) => wallOf(p.value)?.wall ?? []) }]
      : [];
  });
  const cache = new Map<number, number>();
  /** Offset on the clock of a day; the change of the clock itself is by the hour. */
  const offsetAt = (wall: number): number => {
    const hour = Math.floor(wall / 3_600_000);
    const known = cache.get(hour);
    if (known !== undefined) return known;
    let last = -Infinity;
    let offset = changes[0]?.from ?? 0;
    for (const { start, to, rule, until, extra } of changes) {
      const first = Math.floor(start / DAY);
      const day = Math.floor(wall / DAY);
      const time = start - first * DAY;
      const days = rule ? daysOfRule(rule, first, day - 400, day, budget) : [first];
      for (const at of [...days.map((d) => d * DAY + time), ...extra]) {
        if (at <= wall && at > last && at < until + DAY) {
          last = at;
          offset = to;
        }
      }
    }
    cache.set(hour, offset);
    return offset;
  };
  return { toInstant: (wall) => wall - offsetAt(wall), toWall: (instant) => instant + offsetAt(instant + offsetAt(instant)) };
};

/** `/mozilla.org/20050126_1/America/Sao_Paulo` is America/Sao_Paulo. */
const known = (name: string): string | undefined => {
  const parts = name.replace(/^\//, '').split('/');
  return parts.map((_, i) => parts.slice(i).join('/')).find((candidate) => candidate !== '' && isTimeZone(candidate));
};

const zonesOf = (calendar: Component, budget: Budget): ((name: string | undefined) => Zone) => {
  const own = one(calendar, 'X-WR-TIMEZONE')?.value.trim();
  const ownName = own ? known(own) : undefined;
  const fallback = ownName ? named(ownName) : UTC;
  const definitions = new Map(calendar.children.filter((c) => c.name === 'VTIMEZONE').map((c) => [one(c, 'TZID')?.value.trim() ?? '', c]));
  const zones = new Map<string, Zone>();
  return (name) => {
    if (!name) return fallback;
    let zone = zones.get(name);
    if (!zone) {
      const definition = definitions.get(name);
      const real = known(name) ?? (definition ? known(one(definition, 'X-LIC-LOCATION')?.value.trim() ?? '') : undefined);
      zone = real ? named(real) : definition ? described(definition, budget) : fallback;
      zones.set(name, zone);
    }
    return zone;
  };
};

const durationOf = (value: string | undefined): number | undefined => {
  const match = /^\+?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(value?.trim() ?? '');
  if (!match) return undefined;
  const [w, d, h, m, s] = match.slice(1).map((n) => Number(n ?? 0)) as [number, number, number, number, number];
  return ((w * 7 + d) * 86_400 + h * 3600 + m * 60 + s) * 1000;
};

const dateText = (wall: number): string => new Date(wall).toISOString().slice(0, 10);

/**
 * Every occurrence that touches a period of days.
 * @throws SourceError when the text is not a calendar, or has more than it may.
 */
export const eventsOf = (text: string, from: string, to: string): SourceEvent[] => {
  const calendars = parse(text).children.filter((c) => c.name === 'VCALENDAR');
  if (calendars.length === 0) throw new SourceError('not-a-calendar');
  if (calendars.reduce((sum, c) => sum + c.children.filter((e) => e.name === 'VEVENT').length, 0) > MAX_EVENTS) throw new SourceError('too-large');
  const budget = new Budget(STEPS);
  const times = new Budget(MAX_TIMES);
  try {
    return calendars.flatMap((calendar) => eventsIn(calendar, from, to, budget, times));
  } catch (error) {
    if (error instanceof BudgetError) throw new SourceError('too-large');
    throw error;
  }
};

const eventsIn = (calendar: Component, from: string, to: string, budget: Budget, times: Budget): SourceEvent[] => {
  const zoneOf = zonesOf(calendar, budget);
  const written = (prop: Property | undefined, value = prop?.value ?? ''): Written | undefined => {
    const time = wallOf(value);
    return time && { wall: time.wall, dateOnly: time.dateOnly, zone: time.utc ? UTC : time.dateOnly ? UTC : zoneOf(prop?.params.get('TZID')) };
  };
  const list = (event: Component, name: string): Written[] => all(event, name).flatMap((prop) => prop.value.split(',').flatMap((value) => written(prop, value.split('/')[0]) ?? []));
  const [low, high] = [Date.parse(`${from}T00:00:00Z`), Date.parse(`${to}T00:00:00Z`) + DAY - 1];

  /** Once per event, not per day of it: a long text in an event that repeats would be read hundreds of times. */
  const texts = new Map<Component, Pick<SourceEvent, 'title' | 'location' | 'notes'>>();
  const textsOf = (event: Component) => {
    const found = texts.get(event) ?? { title: textOf(event, 'SUMMARY'), location: textOf(event, 'LOCATION'), notes: textOf(event, 'DESCRIPTION') };
    texts.set(event, found);
    return found;
  };

  /** The event moved to start at a time, if it touches the period. */
  const at = (event: Component, uid: string, start: Written, wall: number, recurrence: string | null): SourceEvent[] => {
    const own = written(one(event, 'DTSTART')) ?? start;
    const end = written(one(event, 'DTEND'));
    const duration = durationOf(one(event, 'DURATION')?.value);
    let when: EventWhen;
    if (start.dateOnly) {
      // The end of an all-day event is the day after the last one.
      const days = end ? Math.round((end.wall - own.wall) / DAY) : Math.floor((duration ?? DAY) / DAY);
      const last = Math.min(LAST, wall + Math.max(0, days - 1) * DAY);
      if (last < low || wall > high) return [];
      when = { allDay: true, startDate: dateText(wall), endDate: dateText(last) };
    } else {
      const instant = start.zone.toInstant(wall);
      const length = end ? end.zone.toInstant(end.wall) - own.zone.toInstant(own.wall) : (duration ?? 0);
      // A day to spare, as the day belongs to the device.
      if (instant + Math.max(0, length) < low - DAY || instant > high + DAY) return [];
      when = { allDay: false, start: iso(instant), end: length > 0 ? iso(Math.min(LAST, instant + length)) : null };
    }
    return [{ key: `${uid}\n${recurrence ?? ''}`, ...textsOf(event), when, recurring: recurrence !== null }];
  };

  const byUid = new Map<string, Component[]>();
  calendar.children.forEach((event, i) => {
    if (event.name !== 'VEVENT') return;
    const uid = one(event, 'UID')?.value.trim() || `no-uid-${i}`;
    byUid.set(uid, [...(byUid.get(uid) ?? []), event]);
  });
  const cancelled = (event: Component): boolean => one(event, 'STATUS')?.value.trim().toUpperCase() === 'CANCELLED';
  const nameOf = (time: Written): string => (time.dateOnly ? dateText(time.wall) : iso(time.zone.toInstant(time.wall)));

  return [...byUid].flatMap(([uid, versions]) => {
    const changed = versions.filter((e) => one(e, 'RECURRENCE-ID'));
    const master = versions.filter((e) => !one(e, 'RECURRENCE-ID')).at(-1);
    const single = changed.flatMap((event) => {
      const original = written(one(event, 'RECURRENCE-ID'));
      const start = written(one(event, 'DTSTART'));
      if (!original || !start) return [];
      return [{ name: nameOf(original), event, start }];
    });
    const ones = single.flatMap(({ event, name, start }) => (cancelled(event) ? [] : at(event, uid, start, start.wall, name)));
    const start = master && written(one(master, 'DTSTART'));
    if (!master || !start || cancelled(master)) return ones;

    const rule = parseRule(one(master, 'RRULE')?.value ?? '');
    const extra = list(master, 'RDATE');
    const skipped = list(master, 'EXDATE');
    times.spend(extra.length + skipped.length);
    if (!rule && extra.length === 0) return [...at(master, uid, start, start.wall, null), ...ones];

    const first = Math.floor(start.wall / DAY);
    const time = start.wall - first * DAY;
    const end = written(one(master, 'DTEND'));
    const length = end ? Math.max(0, end.wall - start.wall) : (durationOf(one(master, 'DURATION')?.value) ?? 0);
    // One that started before the period may still be going on.
    const [lowDay, highDay] = [Math.floor((low - length) / DAY) - 2, Math.ceil(high / DAY) + 2];
    const until = written(undefined, untilOf(one(master, 'RRULE')?.value ?? ''));
    const lastWall = !until ? Infinity : until.dateOnly ? until.wall + DAY - 1 : start.dateOnly ? until.wall : start.zone.toWall(until.zone.toInstant(until.wall));
    const walls = new Set([
      ...(rule ? daysOfRule(rule, first, lowDay, highDay, budget) : [first]).map((day) => day * DAY + time).filter((wall) => wall <= lastWall || wall === start.wall),
      ...extra.map((t) => (start.dateOnly || t.dateOnly ? Math.floor(t.wall / DAY) * DAY + time : start.zone.toWall(t.zone.toInstant(t.wall)))),
    ]);
    const gone = new Set([...skipped.map(nameOf), ...single.map(({ name }) => name)]);
    // Some calendars skip a day by its date, although the event has a time.
    const goneDays = new Set(skipped.flatMap((t) => (t.dateOnly ? [dateText(t.wall)] : [])));
    times.spend(walls.size);
    const planned = [...walls].flatMap((wall) => {
      const name = nameOf({ ...start, wall });
      return gone.has(name) || goneDays.has(dateText(wall)) ? [] : at(master, uid, start, wall, name);
    });
    return [...planned, ...ones];
  });
};
