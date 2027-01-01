// @vitest-environment jsdom
import { forgetFamilyStorage } from '@mfp/web-runtime/device-storage';
import { afterEach, expect, it, vi } from 'vitest';
import { browserDeviceStore } from '../src/adapters/outbound/browser-device-store.ts';
import { EVERYTHING } from '../src/domain/filter.ts';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

const choose = () => {
  browserDeviceStore.setView('month');
  browserDeviceStore.setFilter({ ...EVERYTHING, hiddenMemberIds: ['marina'] });
  expect(browserDeviceStore.view()).toBe('month');
  expect(browserDeviceStore.filter().hiddenMemberIds).toEqual(['marina']);
};
const nothingLeft = () => {
  expect(browserDeviceStore.view()).toBeNull();
  expect(browserDeviceStore.filter()).toEqual(EVERYTHING);
};

it('what leaving the family erases from the browser does not come back from the memory of the page (ADR-0038)', () => {
  choose();
  forgetFamilyStorage();
  nothingLeft();
});

it('with the storage blocked the choices last while the page is open, until the family is left', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  choose();
  forgetFamilyStorage();
  nothingLeft();
});
