// Module composition: the management API, or the local fake with `dev.fakeAdapters`.
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpAuditTrail } from '../adapters/outbound/http-audit-trail.ts';
import { createExportAuditTrail, type ExportAuditTrail } from '../application/export-audit-trail.ts';
import type { AuditTrail, OperatorRole } from '../domain/audit-trail.ts';
import { useLocalAuditTrail } from './local-adapters.local.ts';

export interface AuditDependencies {
  readonly trail: AuditTrail;
  readonly exportTrail: ExportAuditTrail;
  /** Roles of the operator who is looking. */
  readonly roles: readonly OperatorRole[];
}

const Context = createContext<AuditDependencies | null>(null);

/** The app says who is looking: the session belongs to another module. */
export function AuditProvider({ roles, children }: { readonly roles: readonly OperatorRole[]; readonly children?: ReactNode }) {
  const http = useHttpClient('api');
  const local = useLocalAuditTrail();
  const trail = useMemo(() => (local ? local() : createHttpAuditTrail(http)), [local, http]);
  const value = useMemo(() => ({ trail, roles, exportTrail: createExportAuditTrail({ trail, now: () => new Date() }) }), [trail, roles]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAuditDependencies(): AuditDependencies {
  const value = useContext(Context);
  if (!value) throw new Error('AuditProvider missing');
  return value;
}
