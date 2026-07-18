const { defineConfig } = require('vitest/config');
const path = require('path');

module.exports = defineConfig({
    test: {
        globals: true,
        environment: 'node',
        include: ['__tests__/**/*.test.js'],
        setupFiles: ['./__tests__/setup.js'],
        testTimeout: 30000,
        hookTimeout: 30000,
        sequence: {
            hooks: 'list',
        },
        pool: 'forks',
        poolOptions: {
            forks: {
                singleFork: true,
            },
        },
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
});
