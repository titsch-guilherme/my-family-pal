import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge';
import type { CloudEvent } from '@mfp/contracts';
import type { ActionRecord, ActionRecords } from '../../../ports/action-records.ts';

/** What the adapter needs from `EventBridgeClient`. */
export interface EventBridgeClientLike {
  send(command: PutEventsCommand): Promise<{ readonly FailedEntryCount?: number | undefined }>;
}

export const createEventBridgeClient = (): EventBridgeClientLike => new EventBridgeClient({});

const SOURCE = 'mfp/mcp-membros';
const TYPE = 'mfp.mcp.MemberActionRecorded.v1';

/** `EVT-MemberActionRecorded`: on the bus it is kept until the assistant puts it in its record, so what is accepted there is not lost. */
export class EventActionRecords implements ActionRecords {
  readonly #client: EventBridgeClientLike;
  readonly #bus: string;
  readonly #newId: () => string;

  constructor(client: EventBridgeClientLike, bus: string, newId: () => string) {
    this.#client = client;
    this.#bus = bus;
    this.#newId = newId;
  }

  async write(record: ActionRecord): Promise<void> {
    const event: CloudEvent<ActionRecord> = {
      specversion: '1.0',
      id: this.#newId(),
      source: SOURCE,
      type: TYPE,
      time: record.occurredAt,
      datacontenttype: 'application/json',
      subject: `action/${record.actionId}`,
      familyid: record.familyId,
      aggregateid: record.actionId,
      correlationid: record.actionId,
      actortype: 'user',
      actorid: record.userId,
      actorvia: 'mcp',
      actorclient: record.client.name,
      data: record,
    };
    const { FailedEntryCount } = await this.#client.send(new PutEventsCommand({ Entries: [{ EventBusName: this.#bus, Source: SOURCE, DetailType: TYPE, Detail: JSON.stringify(event) }] }));
    if (FailedEntryCount) throw new Error('The bus did not take the record of the action.');
  }
}
