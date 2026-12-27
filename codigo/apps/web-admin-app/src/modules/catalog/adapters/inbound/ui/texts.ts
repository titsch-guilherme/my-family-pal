// Texts of the Catálogo screen, from the catalog, and how it writes numbers, dates and names. `t` follows the UI
// language (`<html lang>`, RNF-I18N-001).
import { localized } from '@mfp/web-navigation';
import { CatalogRefusal, type Channel, type FoodState, type Macro, type Measure, type Origin } from '../../../domain/base-catalog.ts';
import { MEASURE_KINDS, type ReferenceNames } from '../../../domain/reference-names.generated.ts';
import { EN_US, PT_BR, type Texts } from './texts.generated.ts';

export const t: Texts = localized<Texts>({ 'pt-BR': PT_BR, 'en-US': EN_US });

const language = (): string => document.documentElement.lang || 'pt-BR';

const ORIGIN = { usda: 'usda', 'open-food-facts': 'openFoodFacts', 'reviewed-suggestion': 'reviewedSuggestion', team: 'originTeam' } as const satisfies Record<Origin, keyof Texts['opsCatalog']>;
const CHANNEL = { web: 'channelWeb', api: 'channelApi', mcp: 'channelMcp', system: 'system' } as const satisfies Record<Channel, keyof Texts['ops']>;
const MACRO = { kcal: 'energy', proteinG: 'protein', carbsG: 'carbs', fatG: 'fat' } as const satisfies Record<Macro, keyof Texts['opsCatalog']>;

export const originName = (origin: Origin): string => t.opsCatalog[ORIGIN[origin]];
export const channelName = (channel: Channel): string => t.ops[CHANNEL[channel]];
export const macroName = (macro: Macro): string => t.opsCatalog[MACRO[macro]];
export const macroUnit = (macro: Macro): string => (macro === 'kcal' ? 'kcal' : 'g');
/** An id that is not in the lists yet shows as it is. */
export const nameIn = (names: ReferenceNames, id: string): string => names[id]?.[language() === 'en-US' ? 'en-US' : 'pt-BR'] ?? id;

export const numberText = (value: number): string => value.toLocaleString(language(), { maximumFractionDigits: 2 });
/** As it goes in a field: no grouping, which the field would not read back. */
export const fieldNumber = (value: number): string => value.toLocaleString(language(), { maximumFractionDigits: 1, useGrouping: false });
export const baseUnit = (state: FoodState): string => (state === 'liquid' ? 'ml' : 'g');

export const measureText = ({ kind, name, amount }: Measure, state: FoodState): string => `1 ${name ?? nameIn(MEASURE_KINDS, kind).toLowerCase()} (${numberText(amount)} ${baseUnit(state)})`;

const timeText = (at: Date): string => at.toLocaleTimeString(language(), { hour: '2-digit', minute: '2-digit' });
export const dateText = (at: Date): string => at.toLocaleDateString(language(), { day: '2-digit', month: '2-digit', year: 'numeric' });
export const whenText = (at: Date): string => `${dateText(at)}, ${timeText(at)}`;
/** The year only when it is another one. */
export const shortWhen = (at: Date): string =>
  at.getFullYear() === new Date().getFullYear() ? `${at.toLocaleDateString(language(), { day: '2-digit', month: '2-digit' })}, ${timeText(at)}` : whenText(at);

const DAY_MS = 24 * 60 * 60_000;
const dayOf = (at: Date): number => Date.UTC(at.getFullYear(), at.getMonth(), at.getDate());
/** `hoje, 11:20`: the day by name next to today. */
export const dayText = (at: Date): string => {
  const days = (dayOf(at) - dayOf(new Date())) / DAY_MS;
  return Math.abs(days) <= 1 ? `${new Intl.RelativeTimeFormat(language(), { numeric: 'auto' }).format(days, 'day')}, ${timeText(at)}` : shortWhen(at);
};

export const failureText = (error: unknown): string => {
  switch (error instanceof CatalogRefusal ? error.reason : 'not-done') {
    case 'version-conflict':
      return t.opsCatalog.versionConflict;
    case 'invalid-values':
      return t.opsCatalog.invalidValues;
    case 'duplicate-barcode':
      return t.opsCatalog.duplicateBarcode;
    case 'role-not-allowed':
      return t.ops.notAllowed;
    case 'outcome-unknown':
      return t.opsTeam.outcomeUnknown;
    default:
      return t.ops.actionFailed;
  }
};
