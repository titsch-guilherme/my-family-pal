import { LIMITS, type AssistantSettings, type SettingChange, type SettingName, type UsageSettings } from '../../domain/settings.ts';
import { exceptionsMade } from './fake-open-family.ts';

const CAP_CHANGED = new Date(2026, 11, 1, 10, 0);
const DURATION_CHANGED = new Date(2026, 10, 20, 10, 0);
const CUTS = { toolCalls: 23, modelCalls: 4, durationSeconds: 11, inputTokens: 1 };

/** Values and people of the approved prototypes: synthetic data. Changes last until the page is reloaded. */
export function createFakeAssistantSettings(): AssistantSettings {
  let settings: UsageSettings = {
    values: { monthlyCap: 3, toolCalls: 8, modelCalls: 6, durationSeconds: 60, inputTokens: 40_000, transientRetries: 1, corrections: 2 },
    lastChanges: {
      monthlyCap: { at: CAP_CHANGED, by: 'Rafa' },
      toolCalls: null,
      modelCalls: null,
      durationSeconds: { at: DURATION_CHANGED, by: 'Rafa' },
      inputTokens: null,
      transientRetries: null,
      corrections: null,
    },
    exceptions: [
      // Not the id of the record, which opens with the default cap.
      { familyId: 'fam_7Q2K_listed', familyName: 'Família de Guilherme', capUsd: 6, until: '2027-01-31', reason: 'Teste do modo treino', by: 'Rafa' },
      { familyId: 'fam_3A8B', familyName: 'Família Andrade', capUsd: 8, until: null, reason: 'Família parceira do piloto', by: 'Rafa' },
      { familyId: 'fam_5L6M', familyName: 'Família Lima', capUsd: 0.5, until: '2027-01-15', reason: 'Uso fora do padrão em análise', by: 'Rafa' },
    ],
  };
  let changes: readonly SettingChange[] = [
    { at: CAP_CHANGED, about: { setting: 'monthlyCap' }, previous: 2, current: 3, by: 'Rafa', channel: 'web', reason: 'lançamento do modo treino' },
    { at: DURATION_CHANGED, about: { setting: 'durationSeconds' }, previous: 45, current: 60, by: 'Rafa', channel: 'web', reason: 'respostas longas cortadas' },
  ];
  return {
    current: async () => ({ ...settings, exceptions: [...settings.exceptions, ...exceptionsMade()] }),
    changes: async () => ({ items: changes, nextCursor: null }),
    async prepare({ values }, part) {
      const lower = (values.monthlyCap ?? 0) < settings.values.monthlyCap;
      return {
        part,
        confirmationId: crypto.randomUUID(),
        expiresAt: new Date(Date.now() + 5 * 60_000),
        signInNeeded: false,
        effect:
          part === 'cap'
            ? { cap: { familiesLosing: lower ? 31 : 0, familiesReturning: lower ? 0 : 9, costBeforeUsd: 520, costAfterUsd: lower ? 455 : 548 } }
            : { cuts: Object.fromEntries(Object.entries(CUTS).filter(([name]) => values[name as SettingName] !== undefined)) },
      };
    },
    async execute({ values, reason }, part) {
      const at = new Date();
      for (const setting of part === 'cap' ? (['monthlyCap'] as const) : LIMITS) {
        const current = values[setting];
        if (current === undefined) continue;
        changes = [{ at, about: { setting }, previous: settings.values[setting], current, by: 'Rafa', channel: 'web', reason: reason.text }, ...changes];
        settings = { ...settings, values: { ...settings.values, [setting]: current }, lastChanges: { ...settings.lastChanges, [setting]: { at, by: 'Rafa' } } };
      }
    },
  };
}
