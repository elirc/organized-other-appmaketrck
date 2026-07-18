import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E Test Configuration
 * Runs full-stack tests against backend + frontend
 */

const BACKEND_PORT = 3002;
const FRONTEND_PORT = 5174;
const BACKEND_URL = `http://localhost:${BACKEND_PORT}`;
const FRONTEND_URL = `http://localhost:${FRONTEND_PORT}`;

export default defineConfig({
    testDir: './tests',
    fullyParallel: false, // Run tests sequentially for shared DB state
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: 1, // Single worker for deterministic DB state
    reporter: [
        ['html', { open: 'never' }],
        ['list'],
    ],

    use: {
        baseURL: FRONTEND_URL,
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },

    /* Configure projects for desktop and tablet viewports */
    projects: [
        {
            name: 'Desktop Chrome',
            use: {
                ...devices['Desktop Chrome'],
                viewport: { width: 1280, height: 720 },
            },
        },
        {
            name: 'Tablet',
            use: {
                ...devices['iPad (gen 7)'],
                viewport: { width: 768, height: 1024 },
            },
        },
    ],

    /* Start backend and frontend servers before tests */
    webServer: [
        {
            command: 'npm run start:test',
            url: `${BACKEND_URL}/api/health`,
            cwd: '../backend',
            reuseExistingServer: !process.env.CI,
            timeout: 60000,
            env: {
                NODE_ENV: 'test',
                PORT: String(BACKEND_PORT),
            },
        },
        {
            command: 'npm run dev -- --port 5174',
            url: FRONTEND_URL,
            cwd: '../frontend',
            reuseExistingServer: !process.env.CI,
            timeout: 60000,
            env: {
                VITE_BACKEND_PORT: String(BACKEND_PORT),
            },
        },
    ],

    /* Global timeout for each test */
    timeout: 30000,
    expect: {
        timeout: 10000,
    },
});
