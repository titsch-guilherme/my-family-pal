// Fake adapter (local dev and audit captures): reveals for 30 minutes and keeps no trail.
import type { SensitiveData } from '../../domain/reveal.ts';

export const createFakeSensitiveData = (): SensitiveData => ({
  reveal: async () => new Date(Date.now() + 30 * 60_000),
});
