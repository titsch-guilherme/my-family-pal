// Copies each new record of the operators' trail (DynamoDB Stream of `mfp-<env>-backoffice-audit`) to the bucket of the
// security account, where no one can change or delete it (RN-BKO-AUDIT-004). One object per record. `If-None-Match` makes a
// repeated delivery harmless and never leaves a second version.

const decode = (value) => {
  if ('S' in value) return value.S;
  if ('N' in value) return Number(value.N);
  if ('BOOL' in value) return value.BOOL;
  if ('NULL' in value) return null;
  if ('M' in value) return Object.fromEntries(Object.entries(value.M).map(([k, v]) => [k, decode(v)]));
  if ('L' in value) return value.L.map(decode);
  throw new Error(`Unsupported attribute value: ${Object.keys(value).join(',')}`);
};

const copy = async (put, { dynamodb }) => {
  // The rest of the item is the record; these are of the table.
  const { PK: _day, SK: _order, about: _index, expiresAt: _expiry, ...record } = decode({ M: dynamodb.NewImage });
  try {
    await put({
      Key: `${record.at.slice(0, 10).replaceAll('-', '/')}/${record.at}-${record.id}.json`,
      Body: JSON.stringify(record),
      ContentType: 'application/json',
      // Object Lock only takes uploads with a checksum.
      ChecksumAlgorithm: 'SHA256',
      IfNoneMatch: '*',
    });
  } catch (error) {
    if (error.name !== 'PreconditionFailed') throw error;
  }
};

/** Stops at the first record that fails: Lambda delivers it again, with the ones after it. */
export const archiveWith = (put) => async ({ Records }) => {
  for (const record of Records) {
    try {
      await copy(put, record);
    } catch (error) {
      // The name only: the record has personal data.
      console.error(JSON.stringify({ level: 'ERROR', operation: 'audit-archive', event_id: record.eventID, error_type: error.name }));
      return { batchItemFailures: [{ itemIdentifier: record.dynamodb.SequenceNumber }] };
    }
  }
  return { batchItemFailures: [] };
};
