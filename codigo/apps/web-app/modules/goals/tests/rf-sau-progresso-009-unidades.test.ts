// RF-SAU-PROGRESSO-009 Peso e medidas na unidade do usuário, camada unitária: as funções puras que convertem peso e
// medidas (RN-SAU-PROGRESSO-012, DEC-647). O serviço guarda kg e cm com duas casas; a tela usa lb e in com até uma.
import { IMPERIAL_UNITS, configureMemberPreferences, refreshMemberPreferences } from '@mfp/web-navigation';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { shownSymbol, toShown, toStored } from '../src/adapters/inbound/ui/format.ts';

describe('RF-SAU-PROGRESSO-009 (unitário)', () => {
  beforeEach(async () => {
    configureMemberPreferences(
      { load: async () => ({ dismissedNotices: [], units: { value: IMPERIAL_UNITS, updatedAt: '2026-12-08T12:00:00.000Z' } }), save: async () => undefined },
      { member: 'u-units', storage: null },
    );
    await refreshMemberPreferences();
  });
  afterEach(() => configureMemberPreferences(null));

  it('[RF-SAU-PROGRESSO-009] C01 Objetivo de peso em libras: 82,4 kg aparecem como 181,7 lb', () => {
    expect(toShown(82.4, 'kg')).toBe(181.7);
    expect(shownSymbol('kg')).toBe('lb');
  });

  it('[RF-SAU-PROGRESSO-009] C02 Registrar peso em libras: 180 lb ficam 81,65 kg', () => {
    expect(toStored(180, 'kg')).toBe(81.65);
    expect(toShown(81.65, 'kg')).toBe(180);
  });

  it('[RF-SAU-PROGRESSO-009] C03 Medidas em polegadas: 84 cm aparecem como 33,1 in', () => {
    expect(toShown(84, 'cm')).toBe(33.1);
    expect(shownSymbol('cm')).toBe('in');
  });

  it('[RF-SAU-PROGRESSO-009] C04 Gordura, dobras e desempenho não mudam', () => {
    expect(toShown(14.9, '%')).toBe(14.9);
    expect(toShown(12, 'mm')).toBe(12);
    expect(toStored(25, 'min')).toBe(25);
    expect(shownSymbol('%')).toBe('%');
  });

  it('[RF-SAU-PROGRESSO-009] C05 Criar objetivo em libras: alvo de 170 lb fica 77,11 kg', () => {
    expect(toStored(170, 'kg')).toBe(77.11);
    expect(toShown(77.11, 'kg')).toBe(170);
  });
});
