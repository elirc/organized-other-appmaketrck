/**
 * Test Setup
 * Configures the test environment before running tests
 */

const { beforeAll, afterAll } = require('vitest');
const path = require('path');
const dotenv = require('dotenv');

// Set test environment
process.env.NODE_ENV = 'test';

// Load test environment variables BEFORE importing db helpers
dotenv.config({ path: path.resolve(__dirname, '../.env.test') });

const { resetDatabase, disconnectDatabase } = require('./helpers/db.js');

beforeAll(async () => {
    // Reset database before all tests
    await resetDatabase();
});

afterAll(async () => {
    // Disconnect from database after all tests
    await disconnectDatabase();
});
