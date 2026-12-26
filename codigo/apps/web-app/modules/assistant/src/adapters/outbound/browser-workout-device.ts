// What the panel asks of the browser. The end of the rest is the one of the workout screen (RN-IA-TREINO-008): the sound
// chosen in Preferências, unless it was turned off on this device, and a vibration.

import { playRestSound, restSoundChoice } from '@mfp/web-navigation';
import type { WorkoutDevice } from '../../domain/workout-gateway.ts';

const SOUND_KEY = 'mfp.workouts.restSound';

const soundOn = (): boolean => {
  try {
    return globalThis.localStorage?.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
};

export function createBrowserWorkoutDevice(): WorkoutDevice {
  return {
    now: () => Date.now(),
    pulse() {
      if (soundOn()) playRestSound(restSoundChoice(), 'pulse');
    },
    restComplete() {
      if (soundOn()) playRestSound(restSoundChoice(), 'final');
      navigator.vibrate?.(300);
    },
    keepAwake() {
      let lock: WakeLockSentinel | undefined;
      let over = false;
      const ask = async () => {
        if (over || document.visibilityState !== 'visible' || !('wakeLock' in navigator)) return;
        try {
          const given = await navigator.wakeLock.request('screen');
          if (over) await given.release();
          else lock = given;
        } catch {
          // Refused (low battery): the screen goes off as usual.
        }
      };
      // The browser lets go of it when the page is hidden.
      document.addEventListener('visibilitychange', ask);
      void ask();
      return () => {
        over = true;
        document.removeEventListener('visibilitychange', ask);
        void lock?.release().catch(() => undefined);
      };
    },
  };
}
