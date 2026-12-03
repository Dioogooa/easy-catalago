import { defineConfig, devices } from '@playwright/test'

const database = process.env.TEST_DATABASE_URL ?? 'postgresql://easycatalago:easycatalago@localhost:5436/easycatalago_test'
if (!new URL(database).pathname.endsWith('_test')) throw new Error("Use um banco isolado com sufixo _test")
process.env.TEST_DATABASE_URL = database
const baseURL = 'http://localhost:3101'

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 90000,
  expect: { timeout: 20000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
  ],
  webServer: {
    command: 'pnpm exec next dev -p 3101',
    env: { DATABASE_URL: database, AUTH_URL: baseURL, PROFILE_KEY:'ab'.repeat(32),
      SMTP_HOST:'127.0.0.1', SMTP_PORT:'1026', SMTP_USER:'', SMTP_PASSWORD:'', MAIL_FROM:'lojas@example.test' },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
