// Release twin of `local-adapters.local.ts` (ADR-0067). Same exports, no simulated code.
import type { AuditTrail } from '../domain/audit-trail.ts';

export const useLocalAuditTrail = (): (() => AuditTrail) | undefined => undefined;
