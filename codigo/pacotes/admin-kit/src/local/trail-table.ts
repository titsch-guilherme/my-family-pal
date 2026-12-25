import { DynamoAuditWriter } from '../aws/dynamo-audit-writer.ts';

/** What the trail of AWS asked of its table. */
export interface TrailWrite {
  readonly command: string;
  readonly condition: string | undefined;
  readonly at: Date;
  readonly expiresAt: Date;
}

/** The writer of AWS over a table that only notes the requests: for the tests of what each service leaves in the trail (RF-BKO-AUDIT-003). */
export const recordedTrail = () => {
  const writes: TrailWrite[] = [];
  const send = async (command: unknown): Promise<void> => {
    const { constructor, input } = command as { constructor: { name: string }; input: { ConditionExpression?: string; Item?: { at: string; expiresAt: number } } };
    writes.push({
      command: constructor.name,
      condition: input.ConditionExpression,
      at: new Date(input.Item?.at ?? Number.NaN),
      expiresAt: new Date((input.Item?.expiresAt ?? Number.NaN) * 1000),
    });
  };
  return { trail: new DynamoAuditWriter({ send }, 'audit'), writes };
};

/** Whole years a record is kept. */
export const yearsKept = ({ at, expiresAt }: TrailWrite): number => Math.floor((expiresAt.getTime() - at.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
