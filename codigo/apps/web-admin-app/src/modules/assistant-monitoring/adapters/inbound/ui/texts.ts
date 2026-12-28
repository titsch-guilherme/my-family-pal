// Texts of the assistant usage screens, from the catalog. `t` follows the UI language (`<html lang>`, RNF-I18N-001).
import { localized } from '@mfp/web-navigation';
import type { AlertKind } from '../../../domain/controls.ts';
import type { Channel, LimitName, SettingName } from '../../../domain/settings.ts';
import { EN_US, PT_BR, type Texts } from './texts.generated.ts';

export const t: Texts = localized<Texts>({ 'pt-BR': PT_BR, 'en-US': EN_US });

const LIMIT = {
  toolCalls: 'toolCalls',
  modelCalls: 'modelCalls',
  durationSeconds: 'duration',
  inputTokens: 'inputTokens',
  transientRetries: 'retries',
  corrections: 'corrections',
} as const satisfies Record<LimitName, keyof Texts['opsUsage']>;

export const limitName = (limit: LimitName): string => t.opsUsage[LIMIT[limit]];
export const settingName = (setting: SettingName): string => (setting === 'monthlyCap' ? t.opsUsage.defaultCap : limitName(setting));

const ALERT = {
  'service-refusals': 'alertServiceRefusals',
  'executor-blocks': 'alertExecutorBlocks',
  'third-party-content': 'alertThirdParty',
  'limited-requests': 'alertLimitedRequests',
  'early-monthly-cap': 'alertEarlyCap',
} as const satisfies Record<AlertKind, keyof Texts['opsUsage']>;

export const alertName = (kind: AlertKind): string => t.opsUsage[ALERT[kind]];

export const channelName = (channel: Channel | null): string => {
  if (channel === 'web') return t.ops.channelWeb;
  if (channel === 'api') return t.ops.channelApi;
  return channel === 'mcp' ? t.ops.channelMcp : '—';
};
