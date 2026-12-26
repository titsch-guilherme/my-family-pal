import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import AdminSetAssistantMonthlyCap from '@mfp/contracts/agent/admin/commands/AdminSetAssistantMonthlyCap.v1.json' with { type: 'json' };
import AdminSetAssistantRequestLimits from '@mfp/contracts/agent/admin/commands/AdminSetAssistantRequestLimits.v1.json' with { type: 'json' };
import AdminSetFamilyAssistantCapException from '@mfp/contracts/agent/admin/commands/AdminSetFamilyAssistantCapException.v1.json' with { type: 'json' };
import AdminSuspendAssistant from '@mfp/contracts/agent/admin/commands/AdminSuspendAssistant.v1.json' with { type: 'json' };
import AdminGetAssistantUsage from '@mfp/contracts/agent/admin/queries/AdminGetAssistantUsage.v1.json' with { type: 'json' };
import AdminGetAssistantUsageSettings from '@mfp/contracts/agent/admin/queries/AdminGetAssistantUsageSettings.v1.json' with { type: 'json' };
import AdminListAssistantControls from '@mfp/contracts/agent/admin/queries/AdminListAssistantControls.v1.json' with { type: 'json' };
import AdminListAssistantSettingChanges from '@mfp/contracts/agent/admin/queries/AdminListAssistantSettingChanges.v1.json' with { type: 'json' };

const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats.default(ajv);

const validators = {
  AdminSetAssistantMonthlyCap: ajv.compile(AdminSetAssistantMonthlyCap['x-result']),
  AdminSetAssistantRequestLimits: ajv.compile(AdminSetAssistantRequestLimits['x-result']),
  AdminSetFamilyAssistantCapException: ajv.compile(AdminSetFamilyAssistantCapException['x-result']),
  AdminSuspendAssistant: ajv.compile(AdminSuspendAssistant['x-result']),
  AdminGetAssistantUsage: ajv.compile(AdminGetAssistantUsage.properties.result),
  AdminGetAssistantUsageSettings: ajv.compile(AdminGetAssistantUsageSettings.properties.result),
  AdminListAssistantControls: ajv.compile(AdminListAssistantControls.properties.result),
  AdminListAssistantSettingChanges: ajv.compile(AdminListAssistantSettingChanges.properties.result),
};

/** Problems of an answer against the published contract (empty when it conforms). */
export const adminContractErrors = (name: keyof typeof validators, result: unknown): unknown[] => (validators[name](result) ? [] : (validators[name].errors ?? []));

/** The counts a preview may bring, by name. */
export const PREVIEW_COUNTS = {
  AdminSetAssistantMonthlyCap: Object.keys(AdminSetAssistantMonthlyCap['x-preview-counts']),
  AdminSetAssistantRequestLimits: Object.keys(AdminSetAssistantRequestLimits['x-preview-counts']),
};
