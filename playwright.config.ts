import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env.js';

const browserTests = /(e2e|a11y)\/.*\.spec\.ts/;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.isCI,
  // One retry collects a trace of an intermittent failure. The run still fails, so flakiness
  // is fixed and never hidden.
  retries: env.isCI ? 1 : 0,
  failOnFlakyTests: env.isCI,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: env.isCI ? [['blob'], ['github'], ['list']] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: env.baseURL,
    locale: 'en-GB',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /setup\/.*\.setup\.ts/ },
    { name: 'api', testMatch: /api\/.*\.spec\.ts/, dependencies: ['setup'] },
    {
      name: 'chromium',
      testMatch: browserTests,
      use: devices['Desktop Chrome'],
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      testMatch: browserTests,
      use: devices['Desktop Firefox'],
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      testMatch: browserTests,
      use: devices['Desktop Safari'],
      dependencies: ['setup'],
    },
    {
      // Compares drafted and reviewed tests, so one browser is enough.
      name: 'ai-review',
      testMatch: /ai-review\/.*\.spec\.ts/,
      use: devices['Desktop Chrome'],
      dependencies: ['setup'],
    },
  ],
});
