// Unidades da conta (RF-IDF-MEMBRO-012, ADR-0082) e o idioma no merge das preferências (RF-IDF-MEMBRO-011).
import { describe, expect, it } from 'vitest';
import { applyUpdate, configureMemberPreferences, getMemberPreferences, updateMemberPreferences } from '../src/member-preferences.ts';
import { IMPERIAL_UNITS, INTERNATIONAL_UNITS, effectiveUnits, foodUnit, fromSi, shownFood, shownFromSi, storedFood, toSi, unitSystem } from '../src/units.ts';

describe('RF-IDF-MEMBRO-012 Unidades de medida', () => {
  it('[RF-IDF-MEMBRO-012] C01 sem escolha, Imperial (EUA) em en-US e Internacional em pt-BR', () => {
    expect(effectiveUnits(null, 'en-US')).toEqual(IMPERIAL_UNITS);
    expect(effectiveUnits(undefined, 'pt-BR')).toEqual(INTERNATIONAL_UNITS);
    expect(effectiveUnits(IMPERIAL_UNITS, 'pt-BR')).toEqual(IMPERIAL_UNITS);
  });

  it('[RF-IDF-MEMBRO-012] C03 grupos misturados não são um sistema (modo granular)', () => {
    expect(unitSystem(INTERNATIONAL_UNITS)).toBe('international');
    expect(unitSystem(IMPERIAL_UNITS)).toBe('imperial');
    expect(unitSystem({ ...INTERNATIONAL_UNITS, trainingLoad: 'lb' })).toBeNull();
  });

  it('[RF-IDF-MEMBRO-012] C04 20 kg guardados aparecem como 44,1 lb, e o valor guardado não muda', () => {
    const stored = 20;
    expect(shownFromSi(stored, 'lb')).toBe(44.1);
    expect(fromSi(stored, 'kg')).toBe(20);
    expect(stored).toBe(20);
  });

  it('[RF-IDF-MEMBRO-012] C05 45 lb vão para kg com duas casas e voltam como 45 lb', () => {
    const stored = toSi(45, 'lb');
    expect(stored).toBe(20.41);
    expect(fromSi(stored, 'lb')).toBe(45);
    for (const [value, unit] of [[12.5, 'in'], [3.5, 'oz'], [8, 'fl oz'], [180.25, 'lb']] as const) expect(fromSi(toSi(value, unit), unit)).toBe(value);
  });

  it('[RF-IDF-MEMBRO-012] C06 a unidade é de quem vê: o peso da Marina, guardado em kg, aparece em lb para quem usa lb', () => {
    const viewer = { ...INTERNATIONAL_UNITS, bodyWeight: 'lb' as const };
    const marinaWeightKg = 62;
    expect(fromSi(marinaWeightKg, effectiveUnits(viewer, 'pt-BR').bodyWeight)).toBe(136.69);
  });
});

describe('RF-IDF-MEMBRO-011 Idioma do app escolhido pelo usuário', () => {
  it('[RF-IDF-MEMBRO-011] C04 vale a escolha mais recente de idioma e de unidades, campo a campo', () => {
    const base = { dismissedNotices: [], language: { value: 'pt-BR' as const, updatedAt: '2026-12-18T10:00:00.000Z' } };
    expect(applyUpdate(base, { language: { value: 'en-US', updatedAt: '2026-12-18T09:00:00.000Z' } }).language?.value).toBe('pt-BR');
    const next = applyUpdate(base, { language: { value: null, updatedAt: '2026-12-18T11:00:00.000Z' }, units: { value: IMPERIAL_UNITS, updatedAt: '2026-12-18T11:00:00.000Z' } });
    expect(next.language?.value).toBeNull();
    expect(next.units?.value).toEqual(IMPERIAL_UNITS);
  });
});

describe('Idioma e unidades no store de preferências (ADR-0082)', () => {
  const sent: unknown[] = [];
  let tick = 0;
  const connect = (member: string) => {
    tick = 0;
    configureMemberPreferences({ load: async () => ({ dismissedNotices: [] }), save: async (u) => void sent.push(u) }, { member, storage: null, now: () => new Date(Date.UTC(2026, 11, 18, 12, 0, tick++)) });
  };

  it('[RF-IDF-MEMBRO-011] C02 [RF-IDF-MEMBRO-011] C05 escolher um idioma grava o campo com o momento; voltar ao sistema grava null', () => {
    connect('u-guilherme');
    updateMemberPreferences({ language: 'en-US' });
    expect(getMemberPreferences().preferences.language).toEqual({ value: 'en-US', updatedAt: '2026-12-18T12:00:00.000Z' });
    updateMemberPreferences({ language: null });
    expect(getMemberPreferences().preferences.language?.value).toBeNull();
    configureMemberPreferences(null);
  });

  it('[RF-IDF-MEMBRO-011] C07 a escolha é da conta que usa o app: outra conta começa sem ela', () => {
    connect('u-lia');
    updateMemberPreferences({ language: 'pt-BR' });
    expect(getMemberPreferences().preferences.language?.value).toBe('pt-BR');
    connect('u-guilherme');
    expect(getMemberPreferences().preferences.language).toBeUndefined();
    configureMemberPreferences(null);
  });

  it('[RF-IDF-MEMBRO-012] C02 escolher um sistema grava os quatro grupos de uma vez', () => {
    connect('u-guilherme');
    updateMemberPreferences({ units: IMPERIAL_UNITS });
    expect(getMemberPreferences().preferences.units?.value).toEqual({ bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'lb', food: 'us' });
    configureMemberPreferences(null);
  });
});

describe('RF-ALI-ALIMENTO-011 Quantidade de alimento na unidade da conta', () => {
  it('[RF-ALI-ALIMENTO-011] C02 200 mL aparecem como 6,8 fl oz no sistema dos EUA e voltam em mL', () => {
    expect(foodUnit('us', 'mL')).toBe('fl oz');
    expect(foodUnit('metric', 'g')).toBe('g');
    expect(shownFood(200, 'us', 'mL')).toBe(6.8);
    expect(shownFood(200, 'metric', 'mL')).toBe(200);
    expect(storedFood(5, 'us', 'g')).toBe(141.75);
    expect(storedFood(5, 'metric', 'g')).toBe(5);
  });
});
