// Black-box E2E of the MCP server of the members in dev (ADR-0085, suite A). One worker: the sign-ins share one return
// address and the journeys share the cap of live test accounts.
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
  reporter: [['@mfp/e2e-web/support/hide-passwords-reporter.mjs'], ['list'], ['junit', { outputFile: process.env.MFP_E2E_JUNIT ?? 'test-results/junit.xml' }]],
  // No picture of any kind: the only page is the one where the password is typed.
  use: { screenshot: 'off', video: 'off', trace: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chromium' } }],
});
