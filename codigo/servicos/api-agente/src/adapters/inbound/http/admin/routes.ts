import type { AdminApi, AuditSubject } from '@mfp/admin-kit';
import AdminSetAssistantMonthlyCap from '@mfp/contracts/agent/admin/commands/AdminSetAssistantMonthlyCap.v1.json' with { type: 'json' };
import AdminSetAssistantRequestLimits from '@mfp/contracts/agent/admin/commands/AdminSetAssistantRequestLimits.v1.json' with { type: 'json' };
import AdminGetAssistantUsage from '@mfp/contracts/agent/admin/queries/AdminGetAssistantUsage.v1.json' with { type: 'json' };
import AdminGetAssistantUsageSettings from '@mfp/contracts/agent/admin/queries/AdminGetAssistantUsageSettings.v1.json' with { type: 'json' };
import AdminListAssistantSettingChanges from '@mfp/contracts/agent/admin/queries/AdminListAssistantSettingChanges.v1.json' with { type: 'json' };
import type { getUsage, GetUsage } from '../../../../application/admin/usage-report.ts';
import type { getUsageSettings, listSettingChanges, setMonthlyCap, setRequestLimits } from '../../../../application/admin/usage-settings.ts';

export interface AdminCommands {
  readonly setMonthlyCap: ReturnType<typeof setMonthlyCap>;
  readonly setRequestLimits: ReturnType<typeof setRequestLimits>;
}

export interface AdminQueries {
  readonly getUsage: ReturnType<typeof getUsage>;
  readonly getUsageSettings: ReturnType<typeof getUsageSettings>;
  readonly listSettingChanges: ReturnType<typeof listSettingChanges>;
}

const setting = (id: string) => (): AuditSubject => ({ target: { type: 'setting', id } });

export const registerAdminCommands = (admin: AdminApi, commands: AdminCommands): void => {
  admin.command(AdminSetAssistantMonthlyCap, commands.setMonthlyCap, setting('monthlyCap'));
  admin.command(AdminSetAssistantRequestLimits, commands.setRequestLimits, setting('requestLimits'));
};

export const registerAdminQueries = (admin: AdminApi, queries: AdminQueries): void => {
  // Seeing the use of one family is on record like opening its page (RN-BKO-USOIA-008).
  admin.query(AdminGetAssistantUsage, queries.getUsage, ({ familyId }: GetUsage) => (familyId ? { target: { type: 'family', id: familyId }, familyId } : {}));
  admin.query(AdminGetAssistantUsageSettings, queries.getUsageSettings);
  admin.query(AdminListAssistantSettingChanges, queries.listSettingChanges);
};
