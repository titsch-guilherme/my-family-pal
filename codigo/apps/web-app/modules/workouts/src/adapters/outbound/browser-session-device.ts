// Browser adapter of SessionDevice: Notification API (only while the tab is open, ADR-0039), a short Web Audio pulse
// that mixes with other audio (RN-SAU-EXECUCAO-013) and `prefers-reduced-motion`.

import type { NoticePermission, SessionDevice } from '../../domain/session-device.ts';

const ASKED_KEY = 'mfp.workouts.noticeAsked';
const SOUND_KEY = 'mfp.workouts.restSound';

const stored = (key: string): string | null => {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
};
const store = (key: string, value: string): void => {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    /* storage unavailable: the choice lasts only for this page */
  }
};

export function createBrowserSessionDevice(): SessionDevice {
  // The question is asked once (SAU-P-20): the answer is kept on the device.
  let asked = stored(ASKED_KEY) === '1';
  let sound = stored(SOUND_KEY) !== 'off';
  let audio: AudioContext | null = null;
  const api = (): typeof Notification | undefined => (typeof Notification === 'undefined' ? undefined : Notification);
  return {
    noticePermission: () => (api() ? (api()!.permission as NoticePermission) : 'unsupported'),
    noticeAsked: () => asked,
    async answerNotice(allow) {
      asked = true;
      store(ASKED_KEY, '1');
      const n = api();
      if (!n) return 'unsupported';
      if (!allow) return n.permission as NoticePermission;
      return (await n.requestPermission()) as NoticePermission;
    },
    notify(text) {
      const n = api();
      if (!n || n.permission !== 'granted' || document.visibilityState === 'visible') return;
      try {
        new n(text);
      } catch {
        // Some browsers only notify from a service worker; the in-app panel still shows the end of the rest.
      }
    },
    soundOn: () => sound,
    setSound(on) {
      sound = on;
      store(SOUND_KEY, on ? 'on' : 'off');
    },
    pulse() {
      if (!sound) return;
      try {
        audio ??= new AudioContext();
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.2, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
        osc.connect(gain).connect(audio.destination);
        osc.start();
        osc.stop(audio.currentTime + 0.2);
      } catch {
        // No audio output: the visual countdown remains.
      }
    },
    prefersReducedMotion: () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
}
