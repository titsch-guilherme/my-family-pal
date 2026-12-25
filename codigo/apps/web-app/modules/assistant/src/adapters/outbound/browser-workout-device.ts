// What the panel asks of the browser. The sound follows the choice made on the workout screen ("Som do descanso").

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
  let audio: AudioContext | undefined;
  return {
    now: () => Date.now(),
    pulse() {
      if (!soundOn() || typeof AudioContext === 'undefined') return;
      try {
        // The same short tone of the workout screen, over whatever is playing (RN-SAU-EXECUCAO-013).
        audio ??= new AudioContext();
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.frequency.value = 880;
        volume.gain.setValueAtTime(0.2, audio.currentTime);
        volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
        tone.connect(volume).connect(audio.destination);
        tone.start();
        tone.stop(audio.currentTime + 0.2);
      } catch {
        // No way to make a sound: the panel still shows the end.
      }
    },
    vibrate() {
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
