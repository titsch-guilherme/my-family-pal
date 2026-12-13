import { defineConfig } from 'vitest/config';

// Tests synthesize the stacks with placeholder ids (envs/_vars.ts); real ids never enter the test run.
export default defineConfig({ test: { env: { MFP_PLACEHOLDER_IDS: '1' }, testTimeout: 60_000 } });
