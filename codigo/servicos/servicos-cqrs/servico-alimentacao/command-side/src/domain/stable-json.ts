/**
 * Stable JSON (sorted keys): the same value always gives the same text, whatever the order its keys were written in.
 * DynamoDB does not keep the order of a map's keys, so a document read back can list them in another order.
 */
export function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stable((value as Record<string, unknown>)[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}
