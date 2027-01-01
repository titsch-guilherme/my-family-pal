// localStorage of this browser. Without it (blocked, private window) the day is celebrated again on the next page load.
import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import type { CelebrationStore } from '../../domain/celebration-store.ts';

const key = (memberId: string) => `mfp.home.celebrated.${memberId}`;
const memory = new Map<string, string>();
onFamilyForgotten(() => memory.clear());

export const browserCelebrationStore: CelebrationStore = {
  last(memberId) {
    try {
      return localStorage.getItem(key(memberId)) ?? memory.get(memberId) ?? null;
    } catch {
      return memory.get(memberId) ?? null;
    }
  },
  celebrated(memberId, date) {
    memory.set(memberId, date);
    try {
      localStorage.setItem(key(memberId), date);
    } catch {
      // Kept in memory for this page.
    }
  },
};
