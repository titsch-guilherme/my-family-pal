import type { AdminApi, AuditSubject } from '@mfp/admin-kit';
import AdminRemoveFamilyAssistantCapException from '@mfp/contracts/agent/admin/commands/AdminRemoveFamilyAssistantCapException.v1.json' with { type: 'json' };
import AdminResumeAssistant from '@mfp/contracts/agent/admin/commands/AdminResumeAssistant.v1.json' with { type: 'json' };
import AdminSetAssistantMonthlyCap from '@mfp/contracts/agent/admin/commands/AdminSetAssistantMonthlyCap.v1.json' with { type: 'json' };
import AdminSetAssistantRequestLimits from '@mfp/contracts/agent/admin/commands/AdminSetAssistantRequestLimits.v1.json' with { type: 'json' };
import AdminSetFamilyAssistantCapException from '@mfp/contracts/agent/admin/commands/AdminSetFamilyAssistantCapException.v1.json' with { type: 'json' };
import AdminSuspendAssistant from '@mfp/contracts/agent/admin/commands/AdminSuspendAssistant.v1.json' with { type: 'json' };
import AdminGetAssistantUsage from '@mfp/contracts/agent/admin/queries/AdminGetAssistantUsage.v1.json' with { type: 'json' };
import AdminGetAssistantUsageSettings from '@mfp/contracts/agent/admin/queries/AdminGetAssistantUsageSettings.v1.json' with { type: 'json' };
import AdminListAssistantControls from '@mfp/contracts/agent/admin/queries/AdminListAssistantControls.v1.json' with { type: 'json' };
import AdminListAssistantSettingChanges from '@mfp/contracts/agent/admin/queries/AdminListAssistantSettingChanges.v1.json' with { type: 'json' };
import type { listControls } from '../../../../application/admin/controls-report.ts';
import type { removeCapException, resumeAssistant, setCapException, suspendAssistant } from '../../../../application/admin/team-controls.ts';
import type { getUsage, GetUsage } from '../../../../application/admin/usage-report.ts';
import type { getUsageSettings, listSettingChanges, setMonthlyCap, setRequestLimits } from '../../../../application/admin/usage-settings.ts';

export interface AdminCommands {
  readonly setMonthlyCap: ReturnType<typeof setMonthlyCap>;
  readonly setRequestLimits: ReturnType<typeof setRequestLimits>;
  readonly setCapException: ReturnType<typeof setCapException>;
  readonly removeCapException: ReturnType<typeof removeCapException>;
  readonly suspend: ReturnType<typeof suspendAssistant>;
  readonly resume: ReturnType<typeof resumeAssistant>;
}

export interface AdminQueries {
  readonly getUsage: ReturnType<typeof getUsage>;
  readonly getUsageSettings: ReturnType<typeof getUsageSettings>;
  readonly listSettingChanges: ReturnType<typeof listSettingChanges>;
  readonly listControls: ReturnType<typeof listControls>;
}

const ofFamily = ({ familyId }: Pick<GetUsage, 'familyId'>): AuditSubject => (familyId ? { target: { type: 'family', id: familyId }, familyId } : {});
const setting = (id: string) => (): AuditSubject => ({ target: { type: 'setting', id } });

type Subject = { readonly familyId: string; readonly familyName?: string; readonly scope?: string; readonly userId?: string; readonly userName?: string };

/** The person, when only they are paused; else the family. The trail finds both by the family. */
const familyOrPerson = ({ familyId, familyName, scope, userId, userName }: Subject): AuditSubject => ({
  target: scope === 'user' && userId ? { type: 'user', id: userId, ...(userName ? { label: userName } : {}) } : { type: 'family', id: familyId, ...(familyName ? { label: familyName } : {}) },
  familyId,
});

export const registerAdminCommands = (admin: AdminApi, commands: AdminCommands): void => {
  admin.command(AdminSetAssistantMonthlyCap, commands.setMonthlyCap, setting('monthlyCap'));
  admin.command(AdminSetAssistantRequestLimits, commands.setRequestLimits, setting('requestLimits'));
  admin.command(AdminSetFamilyAssistantCapException, commands.setCapException, familyOrPerson);
  admin.command(AdminRemoveFamilyAssistantCapException, commands.removeCapException, familyOrPerson);
  admin.command(AdminSuspendAssistant, commands.suspend, familyOrPerson);
  admin.command(AdminResumeAssistant, commands.resume, familyOrPerson);
};

export const registerAdminQueries = (admin: AdminApi, queries: AdminQueries): void => {
  // Seeing the use of one family is on record like opening its page (RN-BKO-USOIA-008).
  admin.query(AdminGetAssistantUsage, queries.getUsage, ofFamily);
  admin.query(AdminListAssistantControls, queries.listControls, ofFamily);
  admin.query(AdminGetAssistantUsageSettings, queries.getUsageSettings);
  admin.query(AdminListAssistantSettingChanges, queries.listSettingChanges);
};
