// In-memory SessionDevice for the fake mode and the tests: records notices, sound pulses and final tones.

import type { NoticePermission, RestSoundKind, SessionDevice } from '../../domain/session-device.ts';

export interface FakeSessionDevice extends SessionDevice {
  readonly notices: string[];
  pulses: number;
  /** The sound of each pulse and final tone, in order (`classic:pulse`, `low:final`). */
  readonly sounds: string[];
  vibrations: number;
  permission: NoticePermission;
  asked: boolean;
  reducedMotion: boolean;
  sound: boolean;
}

export function createFakeSessionDevice(permission: NoticePermission = 'default'): FakeSessionDevice {
  const device: FakeSessionDevice = {
    notices: [],
    pulses: 0,
    sounds: [],
    vibrations: 0,
    permission,
    asked: false,
    reducedMotion: false,
    sound: true,
    noticePermission: () => device.permission,
    noticeAsked: () => device.asked,
    async answerNotice(allow) {
      device.asked = true;
      if (allow && device.permission === 'default') device.permission = 'granted';
      return device.permission;
    },
    notify(text) {
      if (device.permission === 'granted') device.notices.push(text);
    },
    pulse(sound: RestSoundKind) {
      if (!device.sound) return;
      device.pulses++;
      device.sounds.push(`${sound}:pulse`);
    },
    restComplete(sound: RestSoundKind) {
      device.vibrations++;
      if (device.sound) device.sounds.push(`${sound}:final`);
    },
    soundOn: () => device.sound,
    setSound(on) {
      device.sound = on;
    },
    connectionReturns: () => new Promise((resolve) => globalThis.addEventListener('online', () => resolve(), { once: true })),
    prefersReducedMotion: () => device.reducedMotion,
  };
  return device;
}
