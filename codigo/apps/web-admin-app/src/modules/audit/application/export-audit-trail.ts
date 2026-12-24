import { criteriaOf, type AuditFilter, type AuditTrail, type ExportedFile, type Reason } from '../domain/audit-trail.ts';

export type ExportAuditTrail = (filter: AuditFilter, reason: Reason) => Promise<ExportedFile>;

/** The dialog is the operator's confirmation, so both steps of the API follow each other (RN-BKO-MCP-004). */
export const createExportAuditTrail =
  ({ trail, now }: { readonly trail: AuditTrail; readonly now: () => Date }): ExportAuditTrail =>
  async (filter, reason) => {
    const criteria = criteriaOf(filter, now());
    return trail.export(criteria, reason, await trail.prepareExport(criteria, reason));
  };
