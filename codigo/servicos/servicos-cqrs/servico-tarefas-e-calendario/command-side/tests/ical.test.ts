import { describe, expect, it } from 'vitest';
import { eventsOf } from '../src/adapters/outbound/calendars/ical.ts';

const file = (...body: string[]) => ['BEGIN:VCALENDAR', 'VERSION:2.0', ...body, 'END:VCALENDAR', ''].join('\r\n');
const event = (...lines: string[]) => ['BEGIN:VEVENT', 'UID:a@school', 'SUMMARY:Aula', ...lines, 'END:VEVENT'].join('\r\n');
const read = (text: string, from = '2026-12-01', to = '2027-01-31') => eventsOf(text, from, to);
const starts = (text: string, from?: string, to?: string) => read(text, from, to).map(({ when }) => (when.allDay ? `${when.startDate}/${when.endDate}` : when.start)).sort();
const rule = (start: string, text: string) => file(event(`DTSTART:${start}`, `RRULE:${text}`));

describe('iCalendar file', () => {
  it('reads what the family sees, unfolded and unescaped, and nothing about guests or attachments', () => {
    const text = file(
      event('DTSTART:20261228T130000Z', 'DTEND:20261228T140000Z', 'LOCATION:Sala 3\\, bloco B', 'DESCRIPTION:Levar o caderno\\ne a len', ' tes', 'ATTENDEE;CN="Ana: mãe":mailto:ana@example.com', 'ATTACH:https://example.com/a.pdf'),
    );
    const [found] = read(text);
    expect(found).toEqual({
      key: 'a@school\n',
      title: 'Aula',
      when: { allDay: false, start: '2026-12-28T13:00:00Z', end: '2026-12-28T14:00:00Z' },
      location: 'Sala 3, bloco B',
      notes: 'Levar o caderno\ne a lentes',
      recurring: false,
    });
  });

  it('an all-day event ends on the day before the one written', () => {
    expect(starts(file(event('DTSTART;VALUE=DATE:20261224', 'DTEND;VALUE=DATE:20261227')))).toEqual(['2026-12-24/2026-12-26']);
    expect(starts(file(event('DTSTART;VALUE=DATE:20261224')))).toEqual(['2026-12-24/2026-12-24']);
  });

  it('knows the zone by name, by a long name, by its description and by the calendar', () => {
    const zone = ['BEGIN:VTIMEZONE', 'TZID:Leste', 'BEGIN:DAYLIGHT', 'DTSTART:16010311T020000', 'RRULE:FREQ=YEARLY;BYDAY=2SU;BYMONTH=3', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0400', 'END:DAYLIGHT', 'BEGIN:STANDARD', 'DTSTART:16011104T020000', 'RRULE:FREQ=YEARLY;BYDAY=1SU;BYMONTH=11', 'TZOFFSETFROM:-0400', 'TZOFFSETTO:-0500', 'END:STANDARD', 'END:VTIMEZONE'];
    expect(starts(file(event('DTSTART;TZID=America/Sao_Paulo:20261228T100000')))).toEqual(['2026-12-28T13:00:00Z']);
    expect(starts(file(event('DTSTART;TZID=/mozilla.org/20050126_1/America/Sao_Paulo:20261228T100000')))).toEqual(['2026-12-28T13:00:00Z']);
    expect(starts(file(...zone, event('DTSTART;TZID=Leste:20261228T100000')))).toEqual(['2026-12-28T15:00:00Z']);
    expect(starts(file(...zone, event('DTSTART;TZID=Leste:20260728T100000')), '2026-07-01', '2026-07-31')).toEqual(['2026-07-28T14:00:00Z']);
    expect(starts(file('X-WR-TIMEZONE:America/Sao_Paulo', event('DTSTART:20261228T100000')))).toEqual(['2026-12-28T13:00:00Z']);
    expect(starts(file(event('DTSTART:20261228T100000')))).toEqual(['2026-12-28T10:00:00Z']);
  });

  it('keeps the clock of the zone across a change of the clock', () => {
    const text = file(event('DTSTART;TZID=America/New_York:20260302T090000', 'RRULE:FREQ=WEEKLY'));
    expect(starts(text, '2026-03-02', '2026-03-10')).toEqual(['2026-03-02T14:00:00Z', '2026-03-09T13:00:00Z']);
  });

  it('a repetition with days taken out, a day changed, a day cancelled and a day added', () => {
    const text = file(
      event('DTSTART:20261207T100000Z', 'DTEND:20261207T110000Z', 'RRULE:FREQ=WEEKLY;UNTIL=20270104T100000Z', 'EXDATE:20261214T100000Z', 'RDATE:20261216T100000Z'),
      event('RECURRENCE-ID:20261221T100000Z', 'DTSTART:20261222T150000Z', 'DTEND:20261222T160000Z'),
      event('RECURRENCE-ID:20261228T100000Z', 'DTSTART:20261228T100000Z', 'STATUS:CANCELLED'),
    );
    expect(starts(text)).toEqual(['2026-12-07T10:00:00Z', '2026-12-16T10:00:00Z', '2026-12-22T15:00:00Z', '2027-01-04T10:00:00Z']);
    const keys = read(text).map(({ key }) => key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(read(text).every(({ recurring }) => recurring)).toBe(true);
  });

  it('a day moved from after the period into it is found', () => {
    const text = file(event('DTSTART:20261207T100000Z', 'RRULE:FREQ=MONTHLY'), event('RECURRENCE-ID:20270307T100000Z', 'DTSTART:20270130T100000Z'));
    expect(starts(text)).toContain('2027-01-30T10:00:00Z');
  });

  it.each([
    ['20261201T090000Z', 'FREQ=DAILY;INTERVAL=20;COUNT=3', ['2026-12-01', '2026-12-21', '2027-01-10']],
    ['20261130T090000Z', 'FREQ=WEEKLY;BYDAY=MO,FR;COUNT=4', ['2026-12-04', '2026-12-07', '2026-12-11']],
    ['20201204T090000Z', 'FREQ=MONTHLY;BYDAY=1FR', ['2026-12-04', '2027-01-01']],
    ['20201204T090000Z', 'FREQ=MONTHLY;BYDAY=-1FR', ['2026-12-25', '2027-01-29']],
    ['20201231T090000Z', 'FREQ=MONTHLY;BYMONTHDAY=-1', ['2026-12-31', '2027-01-31']],
    ['20201231T090000Z', 'FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1', ['2026-12-31', '2027-01-29']],
    ['19991225T090000Z', 'FREQ=YEARLY', ['2026-12-25']],
    ['20191226T090000Z', 'FREQ=YEARLY;BYMONTH=11;BYDAY=4TH', []],
    ['20201201T090000Z', 'FREQ=WEEKLY;INTERVAL=2;BYDAY=TU;WKST=SU', ['2026-12-08', '2026-12-22', '2027-01-05', '2027-01-19']],
    ['20200106T090000Z', 'FREQ=YEARLY;BYWEEKNO=53;BYDAY=TH', ['2026-12-31']],
    ['20200101T090000Z', 'FREQ=YEARLY;BYYEARDAY=-1', ['2026-12-31']],
    ['20261210T090000Z', 'FREQ=HOURLY', ['2026-12-10']],
  ])('%s with %s', (start, text, days) => {
    // An event with a time comes with a day to spare on both ends.
    const found = starts(rule(start, text)).map((s) => s.slice(0, 10));
    expect(found.filter((day) => day >= '2026-12-01' && day <= '2027-01-31')).toEqual(days);
  });

  it('a rule that never happens ends, and a rule without end costs what the period costs', () => {
    expect(starts(rule('20260101T090000Z', 'FREQ=DAILY;BYMONTH=2;BYMONTHDAY=30'))).toEqual([]);
    expect(starts(rule('20260101T090000Z', 'FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=30'))).toEqual([]);
    expect(starts(rule('00010101T090000Z', 'FREQ=DAILY'))).toHaveLength(62 + 2);
  });

  it('what cannot be understood is left out, without losing the rest', () => {
    const text = file(event('DTSTART:amanhã'), 'linha sem nada', ['BEGIN:VEVENT', 'DTSTART:20261228T130000Z', 'END:VEVENT'].join('\r\n'));
    expect(read(text)).toMatchObject([{ title: null, when: { start: '2026-12-28T13:00:00Z', end: null } }]);
  });

  it('an interval or an end after every date does not stop the reading', () => {
    expect(starts(rule('20261228T130000Z', 'FREQ=YEARLY;INTERVAL=1000000'))).toEqual(['2026-12-28T13:00:00Z']);
    expect(read(file(event('DTSTART:20261228T130000Z', 'DURATION:P99999999999W')))).toMatchObject([{ when: { start: '2026-12-28T13:00:00Z', end: '9999-12-31T00:00:00Z' } }]);
    expect(starts(file(event('DTSTART;VALUE=DATE:20261228', 'DURATION:P99999999999W')))).toEqual(['2026-12-28/9999-12-31']);
  });

  it('a page is not a calendar, and a file has a limit of events and of work', () => {
    expect(() => read('<html><body>Escola</body></html>')).toThrow(/not-a-calendar/);
    expect(() => read(file(...Array.from({ length: 5001 }, () => event('DTSTART:20261228T130000Z'))))).toThrow(/too-large/);
    const heavy = Array.from({ length: 100 }, (_, i) => event('DTSTART:00010101T090000Z', 'RRULE:FREQ=DAILY;COUNT=9999999').replace('a@school', `${i}`));
    expect(() => read(file(...heavy))).toThrow(/too-large/);
  });

  it('a file with too many times is refused early, before the function runs out of time', () => {
    const daily = (count: number) => file(...Array.from({ length: count }, (_, i) => event('DTSTART;TZID=America/Sao_Paulo:20261201T090000', 'RRULE:FREQ=DAILY').replace('a@school', `${i}`)));
    // The time of the processor, not of the clock: with the suites side by side the test waits for its turn.
    const started = process.cpuUsage();
    expect(() => read(daily(2400))).toThrow(/too-large/);
    const dates = Array.from({ length: 100_001 }, () => '20261228T130000').join(',');
    expect(() => read(file(event('DTSTART;TZID=America/Sao_Paulo:20261201T090000', 'RRULE:FREQ=DAILY', `EXDATE;TZID=America/Sao_Paulo:${dates}`)))).toThrow(/too-large/);
    // The first one took 20 seconds. The function has a third of a core and a minute.
    expect(process.cpuUsage(started).user / 1000).toBeLessThan(6000);
  }, 30_000);
});
