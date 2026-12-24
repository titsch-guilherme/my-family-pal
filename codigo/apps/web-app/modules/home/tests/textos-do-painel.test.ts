// @vitest-environment jsdom
// Sentences of the panel by state (RN-INI-PAINEL-008, -009), without the screen.
import { describe, expect, it } from 'vitest';
import { celebrationText, missingText, streakText, weekRange } from '../src/adapters/inbound/ui/format.ts';
import type { DayProgress } from '../src/domain/panel.ts';

document.documentElement.lang = 'pt-BR';
const day = (d: Partial<DayProgress>): DayProgress => ({ complete: false, done: 1, total: 5, missingMeals: [], missingAnyMeals: 0, missingWorkout: false, ...d });
const streak = (days: number, todayComplete = false) => ({ days, todayComplete, openEnded: false });

describe('[RF-INI-PAINEL-007] o que falta para o dia completo', () => {
  it('[RF-INI-PAINEL-007] C03 uma refeição, o treino, os dois ou várias', () => {
    expect(missingText(day({ missingMeals: ['dinner'] }), false)).toBe('Falta o jantar');
    expect(missingText(day({ missingWorkout: true }), false)).toBe('Falta o treino');
    expect(missingText(day({ missingMeals: ['dinner'], missingWorkout: true }), false)).toBe('Falta o jantar e o treino');
    expect(missingText(day({ missingMeals: ['dinner'], missingWorkout: true }), true)).toBe('Falta o jantar e terminar o treino');
    expect(missingText(day({ missingMeals: ['lunch', 'dinner'] }), false)).toBe('Faltam 2 refeições');
    expect(missingText(day({ missingMeals: ['lunch', 'dinner'], missingWorkout: true }), false)).toBe('Faltam 2 refeições e o treino');
  });
  it('[RF-INI-PAINEL-007] C03 sem cardápio, conta refeições', () => {
    expect(missingText(day({ done: 0, total: 3, missingAnyMeals: 3 }), false)).toBe('Registre 3 refeições');
    expect(missingText(day({ done: 1, total: 3, missingAnyMeals: 2 }), false)).toBe('Faltam 2 refeições');
    expect(missingText(day({ done: 2, total: 3, missingAnyMeals: 1 }), false)).toBe('Falta 1 refeição');
  });
  it('[RF-INI-PAINEL-007] C04 a frase da comemoração', () => {
    expect(celebrationText(7, true)).toBe('Refeições registradas e treino feito. Sua sequência chegou a 7 dias.');
    expect(celebrationText(7, false)).not.toContain('treino');
    expect(celebrationText(1, true)).toBeTruthy();
    expect(celebrationText(1, false)).toBeNull();
  });
});

describe('[RF-INI-PAINEL-008] a segunda linha da sequência', () => {
  it('[RF-INI-PAINEL-008] C02 e C03 hoje completo, o próximo número, o recorde ou o primeiro dia', () => {
    expect(streakText(streak(7, true), 7)).toBe('Hoje completo');
    expect(streakText(streak(6), 6)).toBe('Complete hoje para chegar a 7');
    expect(streakText(streak(0), 12)).toBe('Recorde: 12 dias');
    expect(streakText(streak(0), 1)).toBe('Complete hoje para chegar a 1');
    expect(streakText(streak(0), 0)).toBe('Complete o primeiro dia');
  });
});

describe('[RF-INI-PAINEL-012] a semana do cardápio', () => {
  it('[RF-INI-PAINEL-012] C01 a semana no mesmo mês e em dois meses', () => {
    expect(weekRange('2026-12-07')).toBe('7 a 13 de dezembro');
    expect(weekRange('2026-11-30')).toBe('30 de novembro a 6 de dezembro');
  });
});
