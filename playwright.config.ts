import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Loads variables from .env (copy .env.example → .env)
dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * Exam base configuration.
 * You may adjust it (timeouts, reporters, projects…) if you justify it in SUBMISSION.md.
 * See https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }], ['list']],
  // The public Toolshop instance is shared and sometimes slow: 10 s for web-first assertions.
  expect: { timeout: 10_000 },
  use: {
    // Toolshop exposes data-test attributes → getByTestId('search-query')
    testIdAttribute: 'data-test',
    baseURL: process.env.BASE_URL ?? 'https://practicesoftwaretesting.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
