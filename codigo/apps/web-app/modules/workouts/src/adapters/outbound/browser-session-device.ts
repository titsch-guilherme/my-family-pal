// Browser adapter of SessionDevice: Notification API (only while the tab is open, ADR-0039), the rest end sound in Web
// Audio, which mixes with other audio (RN-SAU-EXECUCAO-013, RF-SAU-EXECUCAO-014), and `prefers-reduced-motion`.

import { playRestSound } from '@mfp/web-navigation';
import type { NoticePermission, SessionDevice } from '../../domain/session-device.ts';

/** From 5 s to 1 min between one try and the next, while the browser says nothing. */
const FIRST_WAIT_MS = 5_000;
const LONGEST_WAIT_MS = 60_000;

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
    pulse(kind) {
      if (sound) playRestSound(kind, 'pulse');
    },
    restComplete(kind) {
      if (sound) playRestSound(kind, 'final');
      // With the sound off, the phone only vibrates (RF-SAU-EXECUCAO-014 C04). Browsers without vibration ignore it.
      globalThis.navigator?.vibrate?.(300);
    },
    connectionReturns: (attempt) =>
      new Promise((resolve) => {
        const done = () => {
          clearTimeout(timer);
          globalThis.removeEventListener('online', done);
          resolve();
        };
        const timer = setTimeout(done, Math.min(FIRST_WAIT_MS * 2 ** attempt, LONGEST_WAIT_MS));
        globalThis.addEventListener('online', done);
      }),
    prefersReducedMotion: () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
}
