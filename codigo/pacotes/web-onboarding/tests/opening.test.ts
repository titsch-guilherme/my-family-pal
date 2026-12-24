import { describe, expect, it } from 'vitest';
import { nextOpening, type OpeningSituation } from '../src/index.ts';

const home: OpeningSituation = { atHome: true, free: true, workoutInProgress: false, hasPages: () => true };

describe('nextOpening', () => {
  it('[RF-ONB-MODULOS-007] C03 uma vez por abertura: depois de fechada, voltar ao Início não a reabre', () => {
    expect(nextOpening('waiting', home)).toBe('open');
    expect(nextOpening('done', { ...home, atHome: false })).toBe('done');
    expect(nextOpening('done', home)).toBe('done');
  });

  it('waits away from the Home, behind another question and while the workout is not known', () => {
    for (const change of [{ atHome: false }, { free: false }, { workoutInProgress: null }]) expect(nextOpening('waiting', { ...home, ...change })).toBe('waiting');
  });

  it('gives up this opening with a workout in progress or with nothing to show', () => {
    expect(nextOpening('waiting', { ...home, workoutInProgress: true })).toBe('done');
    expect(nextOpening('waiting', { ...home, hasPages: () => false })).toBe('done');
  });
});
