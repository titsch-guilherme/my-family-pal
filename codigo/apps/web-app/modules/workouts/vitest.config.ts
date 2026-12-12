// The screen tests of the workouts module render whole flows (plan, library, session); under a loaded machine (the
// full web-app run in parallel, captures) some take longer than vitest's default 5 s.
import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { testTimeout: 20_000 } });
