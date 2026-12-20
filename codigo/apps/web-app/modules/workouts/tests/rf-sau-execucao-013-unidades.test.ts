// RF-SAU-EXECUCAO-013 Carga na unidade do usuário, camada unitária: as funções puras que convertem, arredondam e
// sugerem a carga (RN-SAU-EXECUCAO-016, DEC-647). O serviço guarda kg com duas casas; a tela usa lb com até uma.
import { afterEach, describe, expect, it } from 'vitest';
import { sessionsAt } from '../src/adapters/outbound/fake-session-gateway.ts';
import { loadUnitLabel, shownLoad, storedLoad } from '../src/adapters/inbound/ui/load-unit.ts';
import { stepLoad, suggestLoad } from '../src/domain/load-suggestion.ts';
import { forgetUnits, useUnits } from './units.ts';

describe('RF-SAU-EXECUCAO-013 (unitário)', () => {
  afterEach(forgetUnits);

  it('[RF-SAU-EXECUCAO-013] C01 Carga sugerida em libras: a sugestão sobe um passo de lb sobre o valor mostrado', async () => {
    await useUnits();
    const target = [12, 12, 12];
    const s = suggestLoad(sessionsAt(14, target, target, target), target, 'dumbbell_pair', 'lb');
    expect(s).toMatchObject({ kind: 'raise', loadKg: 14.92 });
    expect(shownLoad(s!.loadKg)).toBe(32.9);
  });

  it('[RF-SAU-EXECUCAO-013] C02 Registrar em libras: 135 lb digitadas ficam 61,23 kg e voltam como 135', async () => {
    await useUnits();
    expect(storedLoad(135)).toBe(61.23);
    expect(shownLoad(61.23)).toBe(135);
  });

  it('[RF-SAU-EXECUCAO-013] C03 Botões de passo em libras: 5 lb na barra, 2 lb no halter', () => {
    expect(Math.round((stepLoad(61.23, 'barbell', 1, 'lb') / 0.45359237) * 10) / 10).toBe(140);
    expect(Math.round((stepLoad(14, 'dumbbell_pair', -1, 'lb') / 0.45359237) * 10) / 10).toBe(28.9);
  });

  it('[RF-SAU-EXECUCAO-013] C04 Alvo do treino em libras: 100 kg aparecem como 220,5 lb', async () => {
    await useUnits();
    expect(shownLoad(100)).toBe(220.5);
    expect(loadUnitLabel()).toBe('lb');
    expect(storedLoad(225)).toBe(102.06);
  });

  it('[RF-SAU-EXECUCAO-013] C05 Volume e recordes em libras: 6.748 kg de volume aparecem como 14.876,8', async () => {
    await useUnits();
    expect(shownLoad(6748)).toBe(14876.8);
    expect(shownLoad(19.5)).toBe(43);
  });
});
