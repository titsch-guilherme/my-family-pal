import { afterEach, expect, it, vi } from 'vitest';
import { getWorkoutInProgress, publishWorkoutInProgress, subscribeWorkoutInProgress } from '../src/index.ts';

afterEach(() => publishWorkoutInProgress(null));

it('starts unknown and tells the listeners only when it changes', () => {
  const listener = vi.fn();
  const stop = subscribeWorkoutInProgress(listener);
  expect(getWorkoutInProgress()).toBeNull();
  publishWorkoutInProgress(true);
  publishWorkoutInProgress(true);
  expect(getWorkoutInProgress()).toBe(true);
  expect(listener).toHaveBeenCalledOnce();
  stop();
  publishWorkoutInProgress(false);
  expect(listener).toHaveBeenCalledOnce();
});
