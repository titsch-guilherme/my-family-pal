// Black-box E2E of the web-app against the real dev environment (ADR-0066). One worker: the journeys are long, share
// the cap of live test accounts and must not race each other. No web server is started here: the target is deployed.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'journeys',
  testMatch: '**/*.spec.mjs',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 240_000,
  expect: { timeout: 20_000 },
  outputDir: process.env.MFP_E2E_OUTPUT_DIR ?? 'test-results',
  reporter: [['./support/hide-passwords-reporter.mjs'], ['list'], ['junit', { outputFile: process.env.MFP_E2E_JUNIT ?? 'test-results/junit.xml' }]],
  use: {
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    screenshot: 'on',
    video: 'retain-on-failure',
    trace: 'off',
  },
  // The full Chromium, not the reduced "headless shell": the shell has no on-device speech recognition and kills the tab
  // when the Assistant asks for it.
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chromium' } }],
});
