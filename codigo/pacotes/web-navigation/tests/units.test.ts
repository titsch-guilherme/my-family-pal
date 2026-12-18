// Unidades da conta (RF-IDF-MEMBRO-012, ADR-0082) e o idioma no merge das preferências (RF-IDF-MEMBRO-011).
import { describe, expect, it } from 'vitest';
import { applyUpdate } from '../src/member-preferences.ts';
import { IMPERIAL_UNITS, INTERNATIONAL_UNITS, effectiveUnits, unitSystem } from '../src/units.ts';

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
