// A field of an event that says who somebody is has to be known to the erasure of a member (RNF-PRIV-006, DIV-2742): the
// outbox keeps the event for 90 days. This reads the contracts, so an event with a new field of that kind fails here.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isOfMember } from '../src/data-erasure.ts';

interface Schema {
  readonly description?: string;
  readonly properties?: Readonly<Record<string, Schema>>;
  readonly items?: Schema;
  readonly additionalProperties?: Schema | boolean;
  readonly oneOf?: ReadonlyArray<Schema>;
  readonly anyOf?: ReadonlyArray<Schema>;
  readonly allOf?: ReadonlyArray<Schema>;
}

/** Who did something stays as an id that leads to nobody (PQ-215). */
const AUTHORS = ['health/CustomExerciseCreated createdBy', 'health/HealthProfileUpdated updatedBy', 'health/ProgressEntryUpdated editedBy', 'health/ProgressRecorded recordedBy', 'health/TrainingDefaultsSet updatedBy', 'health/WorkoutSessionCompleted recordedBy', 'health/WorkoutSessionStarted recordedBy'];

/** What Tarefas looks for itself (`member-erasure.ts`, `rnf-priv-006-member.test.ts`): who a completion counts for, and whose a time is. */
const OF_TAREFAS = [
  'planner/ReminderCancelled reminderId',
  'planner/ReminderScheduled reminderId',
  'planner/ReminderScheduled target.occurrenceKey',
  'planner/TaskOccurrenceClaimed occurrenceKey',
  'planner/TaskOccurrenceCompleted completedBy',
  'planner/TaskOccurrenceCompleted occurrenceKey',
  'planner/TaskOccurrenceReopened occurrenceKey',
  'planner/TaskOccurrenceSkipped occurrenceKey',
  'planner/TaskOccurrenceUnskipped occurrenceKey',
];

const NAME = /member|user|person|people|author|actor|owner|recipient|participant|(By|For|To|From|Key)$/i;
const TEXT = /\b(membros?|pessoas?|usuári[oa]s?|dependentes?|adultos?|quem)\b/i;

/** Each field that says who somebody is, with data that have only it: the member in it, among others in a list. */
const fieldsOf = (schema: Schema, path: ReadonlyArray<string> = [], wrap: (value: unknown) => unknown = (value) => value): ReadonlyArray<readonly [string, unknown]> => [
  ...Object.entries(schema.properties ?? {}).flatMap(([name, field]) => {
    const here = [...path, name];
    const put = (value: unknown) => wrap({ [name]: value });
    const isPerson = !field.properties && (NAME.test(name) || TEXT.test(`${field.description ?? ''} ${field.items?.description ?? ''}`));
    return [...(isPerson ? [[here.join('.'), put(field.items ? ['M2', 'M1'] : /(Key|^reminderId)$/.test(name) ? 'S1~2026-12-23~M1' : 'M1')] as const] : []), ...fieldsOf(field, here, put)];
  }),
  ...(schema.items ? fieldsOf(schema.items, path, (value) => wrap([value])) : []),
  ...(typeof schema.additionalProperties === 'object' ? fieldsOf(schema.additionalProperties, path, (value) => wrap({ other: value })) : []),
  ...[...(schema.oneOf ?? []), ...(schema.anyOf ?? []), ...(schema.allOf ?? [])].flatMap((option) => fieldsOf(option, path, wrap)),
];

const leftBy = (schema: Schema): string[] => [
  ...new Set(fieldsOf(schema).flatMap(([field, data]) => (isOfMember({ PK: 'FAMILY#F1', SK: 'EVENT#1', detail: { data } }, 'M1') ? [] : [field]))),
];

const contracts = new URL('../../../contratos/', import.meta.url);

describe('[RNF-PRIV-006] the fields of the events that say who somebody is', () => {
  it('every one is looked for by the erasure of a member, or is on a list here that says why not', () => {
    const left = ['nutrition', 'health', 'planner', 'notifications'].flatMap((service) =>
      readdirSync(new URL(`${service}/events/`, contracts))
        .filter((file) => file.endsWith('.json'))
        .flatMap((file) => leftBy(JSON.parse(readFileSync(new URL(`${service}/events/${file}`, contracts), 'utf8')) as Schema).map((field) => `${service}/${file.split('.')[0]} ${field}`)),
    );
    expect(left.sort()).toEqual([...AUTHORS, ...OF_TAREFAS].sort());
  });

  it('a new field is seen by its name or its description, at any depth', () => {
    const inside = (field: Schema): Schema => ({ properties: { list: { items: { oneOf: [{ properties: field.properties ?? {} }] } } } });
    expect(leftBy(inside({ properties: { approvedBy: {}, slotKey: {}, title: {} } }))).toEqual(['list.approvedBy', 'list.slotKey']);
    expect(leftBy({ properties: { handledBy: { description: 'Quem resolveu.' } } })).toEqual(['handledBy']);
    expect(leftBy(inside({ properties: { guests: { description: 'Membros convidados.', items: {} }, ownerId: {} } }))).toEqual([]);
  });
});
