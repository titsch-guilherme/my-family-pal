// @vitest-environment jsdom
import { forgetFamilyStorage } from '@mfp/web-runtime/device-storage';
import { afterEach, expect, it, vi } from 'vitest';
import { browserDeviceStore } from '../src/adapters/outbound/browser-device-store.ts';
import { startTimer } from '../src/domain/timer.ts';

const timer = startTimer({ seriesId: 's-dentes', occurrenceKey: 's-dentes:2026-12-08:theo:evening', title: 'Escovar os dentes', durationMs: 120_000 }, 1_000);

afterEach(() => {
  vi.restoreAllMocks();
  browserDeviceStore.setTimer(null);
  localStorage.clear();
});

it('[RF-TAR-HABITO-004] C07 what signing out erases from the browser does not come back from the memory of the page', () => {
  browserDeviceStore.setTimer(timer);
  browserDeviceStore.setFilter({ kinds: ['skipped'], memberIds: ['marina'] });
  expect(browserDeviceStore.timer()).toEqual(timer);
  forgetFamilyStorage();
  expect(browserDeviceStore.timer()).toBeNull();
  expect(browserDeviceStore.filter()).toEqual({ kinds: [], memberIds: [] });
});

it('[RF-TAR-HABITO-004] with the storage blocked the timer lasts while the page is open', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  browserDeviceStore.setTimer(timer);
  expect(browserDeviceStore.timer()).toEqual(timer);
  // Nor does it stay there once the family is forgotten.
  forgetFamilyStorage();
  expect(browserDeviceStore.timer()).toBeNull();
});
