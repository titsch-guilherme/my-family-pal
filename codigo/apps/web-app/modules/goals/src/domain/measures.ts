// Body measures catalog (ART-MEDIDAS): groups, units, the 25 measures and the assessment protocols
// (RN-SAU-OBJETIVO-002, RN-SAU-PROGRESSO-001/-009). Pure data and lookups; the data is generated from the artifact.

import { MEASURE_CATALOG } from './measure-catalog.generated.ts';

export type Locale = 'pt-BR' | 'en-US';
export type LocalizedText = Readonly<Record<Locale, string>>;
export type MeasureGroupId = 'body_weight' | 'body_composition' | 'circumference' | 'skinfold';
export type MeasureUnitId = 'kg' | 'cm' | 'mm' | 'percent';
export type ProtocolId = 'jackson-pollock-3-male' | 'jackson-pollock-3-female' | 'jackson-pollock-7' | 'circumferences-full';

export interface MeasureDef {
  readonly id: string;
  readonly group: string;
  readonly unit: string;
  readonly name: LocalizedText;
  readonly howTo: LocalizedText;
  readonly side: string | null;
  readonly status: string;
}

export interface ProtocolDef {
  readonly id: string;
  readonly name: LocalizedText;
  readonly sex: string;
  readonly measures: ReadonlyArray<string>;
}

export interface MeasureCatalog {
  readonly version: string;
  readonly groups: ReadonlyArray<{ readonly id: string; readonly name: LocalizedText }>;
  readonly units: ReadonlyArray<{ readonly id: string; readonly symbol: string; readonly metric: string; readonly imperial: string }>;
  readonly measures: ReadonlyArray<MeasureDef>;
  readonly protocols: ReadonlyArray<ProtocolDef>;
}

export const CATALOG: MeasureCatalog = MEASURE_CATALOG;
export const BODY_WEIGHT = 'body-weight';
export const BODY_FAT = 'body-fat-percentage';

export const activeMeasures = (): ReadonlyArray<MeasureDef> => CATALOG.measures.filter((m) => m.status === 'active');
export const measureById = (id: string | null | undefined): MeasureDef | undefined => CATALOG.measures.find((m) => m.id === id);
export const protocolById = (id: string): ProtocolDef | undefined => CATALOG.protocols.find((p) => p.id === id);
export const groupName = (id: string, locale: Locale): string => CATALOG.groups.find((g) => g.id === id)?.name[locale] ?? id;

/** Unit symbol as shown next to a value ("kg", "%"). Free units (performance) pass through. */
export const unitSymbol = (unit: string): string => CATALOG.units.find((u) => u.id === unit)?.symbol ?? unit;

/** Valid range of a measure value (RN-SAU-PROGRESSO-009): skinfolds 2–80 mm, circumferences 10–250 cm. */
export function rangeOf(measureId: string | null | undefined): { readonly min: number; readonly max: number } | null {
  const group = measureById(measureId)?.group;
  if (group === 'skinfold') return { min: 2, max: 80 };
  if (group === 'circumference') return { min: 10, max: 250 };
  return null;
}

/** Protocol measures that are skinfolds compute the estimated body fat (RN-SAU-PROGRESSO-010). */
export const isSkinfoldProtocol = (id: string): boolean => id.startsWith('jackson-pollock');
export const skinfoldSites = (id: string): number => protocolById(id)?.measures.length ?? 0;
