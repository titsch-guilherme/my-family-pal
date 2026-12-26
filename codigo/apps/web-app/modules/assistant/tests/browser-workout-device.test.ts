// @vitest-environment jsdom
// The end of the rest with the assistant is the one of the workout screen (RN-IA-TREINO-008): the sound of the account,
// the switch kept on this device and the vibration.
import { configureMemberPreferences, refreshMemberPreferences } from '@mfp/web-navigation';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createBrowserWorkoutDevice } from '../src/adapters/outbound/browser-workout-device.ts';

let tones: number[];
const vibrate = vi.fn();

function rest(): void {
  const device = createBrowserWorkoutDevice();
  device.pulse();
  device.restComplete();
}

async function choose(value?: 'low'): Promise<void> {
  configureMemberPreferences(
    { load: async () => ({ dismissedNotices: [], ...(value ? { restSound: { value, updatedAt: '2026-12-08T12:00:00.000Z' } } : {}) }), save: async () => undefined },
    { member: 'u-sound', storage: null },
  );
  await refreshMemberPreferences();
}

describe('RF-IA-TREINO-004 o fim do descanso no navegador', () => {
  beforeEach(() => {
    tones = [];
    vibrate.mockClear();
    const param = () => ({ value: 0, setValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined });
    vi.stubGlobal('AudioContext', class {
      currentTime = 0;
      destination = {};
      createGain = () => ({ gain: param(), connect: (to: unknown) => to });
      createOscillator = () => {
        const frequency = param();
        return { frequency, connect: (to: unknown) => to, start: () => void tones.push(frequency.value), stop: () => undefined };
      };
    });
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    configureMemberPreferences(null);
  });

  it('[RF-IA-TREINO-004] C03 Fim do descanso: sem escolha na conta, toca o Clássico e vibra', async () => {
    await choose();
    rest();
    expect(tones).toEqual([880, 880]);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  it('[RF-IA-TREINO-004] C03 Fim do descanso: toca o som escolhido na conta', async () => {
    await choose('low');
    rest();
    expect(tones).toEqual([523.25, 659.26]);
  });

  it('[RF-IA-TREINO-004] C03 Fim do descanso: com o som desligado neste aparelho, só vibra', async () => {
    await choose('low');
    localStorage.setItem('mfp.workouts.restSound', 'off');
    rest();
    expect(tones).toEqual([]);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });
});
