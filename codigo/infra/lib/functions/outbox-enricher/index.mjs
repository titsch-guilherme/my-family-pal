// EventBridge Pipe enrichment of the outbox relay (03-cqrs-e-eventos §1): DynamoDB Stream record of an outbox item
// (`entity='Event'`) -> the CloudEvent stored in `detail`. The Pipe publishes it as the event `detail`, with the
// CloudEvent `type` as `detail-type`. No dependencies: the attribute-value decoding is done here.

const decode = (value) => {
  if ('S' in value) return value.S;
  if ('N' in value) return Number(value.N);
  if ('BOOL' in value) return value.BOOL;
  if ('NULL' in value) return null;
  if ('M' in value) return Object.fromEntries(Object.entries(value.M).map(([k, v]) => [k, decode(v)]));
  if ('L' in value) return value.L.map(decode);
  if ('SS' in value) return [...value.SS];
  if ('NS' in value) return value.NS.map(Number);
  throw new Error(`Unsupported attribute value: ${Object.keys(value).join(',')}`);
};

export const handler = async (records) =>
  records.map((record) => {
    const detail = record?.dynamodb?.NewImage?.detail;
    if (!detail) throw new Error(`Outbox record without detail: ${record?.eventID}`);
    return decode(detail);
  });
