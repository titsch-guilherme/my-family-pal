// Local-only adapters of the audit module (ADR-0067): the Vite dev server and the tests load this file;
// `vite build` resolves it to `local-adapters.release.ts`, so the fakes never reach a published bundle.
import { useFlag } from '@mfp/web-config/react';
import { createFakeAuditTrail } from '../adapters/outbound/fake-audit-trail.ts';
import type { AuditTrail } from '../domain/audit-trail.ts';

export const useLocalAuditTrail = (): (() => AuditTrail) | undefined => (useFlag('dev.fakeAdapters', false) ? createFakeAuditTrail : undefined);
