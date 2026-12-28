import { IDEMPOTENCY_TTL_SECONDS, formatTraceparent, newSpanId, newTraceId, ulid, uuid } from '@mfp/service-kit';
import type { CommandEnvelope } from '../application/commands.ts';

/** Envelope of a command the service runs for itself: its own correlation and a fresh idempotency key. `by`: the job. */
export const systemEnvelope = (operation: string, subject: string, by: `system-${string}`): CommandEnvelope => {
  const actor = { userId: by, familyId: undefined, roles: [], memberships: {}, type: 'system' } as const;
  const key = ulid();
  const fingerprint = `${operation}:${subject}`;
  return {
    actor,
    correlationId: uuid(),
    traceparent: formatTraceparent(newTraceId(), newSpanId()),
    idempotency: {
      key,
      scope: actor.userId,
      operation,
      fingerprint,
      recordFor: (output) => ({
        scope: actor.userId,
        key,
        operation,
        fingerprint,
        status: 200,
        body: output,
        createdAt: new Date().toISOString(),
        expiresAt: Math.floor(Date.now() / 1000) + IDEMPOTENCY_TTL_SECONDS,
      }),
    },
  };
};
