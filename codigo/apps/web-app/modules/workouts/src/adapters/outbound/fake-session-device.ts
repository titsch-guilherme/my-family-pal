// In-memory SessionDevice for the fake mode and the tests: records notices and sound pulses.

import type { NoticePermission, SessionDevice } from '../../domain/session-device.ts';

export interface FakeSessionDevice extends SessionDevice {
  readonly notices: string[];
  pulses: number;
  permission: NoticePermission;
  asked: boolean;
  reducedMotion: boolean;
  sound: boolean;
}

export function createFakeSessionDevice(permission: NoticePermission = 'default'): FakeSessionDevice {
  const device: FakeSessionDevice = {
    notices: [],
    pulses: 0,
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
    pulse() {
      if (device.sound) device.pulses++;
    },
    soundOn: () => device.sound,
    setSound(on) {
      device.sound = on;
    },
    prefersReducedMotion: () => device.reducedMotion,
  };
  return device;
}
