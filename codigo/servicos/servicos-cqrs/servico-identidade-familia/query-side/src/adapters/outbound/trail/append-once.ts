import type { AuditWriter } from '@mfp/admin-kit/core';

/** For records whose id comes from an event: a redelivery finds the record already there, and that is success. */
export const appendOnce = (trail: AuditWriter): AuditWriter => ({
  async append(record) {
    try {
      await trail.append(record);
    } catch (error) {
      if (!(error instanceof Error && error.name === 'ConditionalCheckFailedException')) throw error;
    }
  },
});
