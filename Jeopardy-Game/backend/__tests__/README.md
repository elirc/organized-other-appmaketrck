# Backend Testing Guide

## Prerequisites

1. Docker installed and running
2. Node.js 18+
3. npm

## Test Database Setup

### 1. Start the test database

```bash
npm run test:db:up
```

This starts a PostgreSQL container on port 5433 with:
- Database: `jeopardy_test`
- User: `test_user`
- Password: `test_password`

### 2. Reset/Migrate the test database

```bash
npm run test:db:reset
```

This runs Prisma migrations and seeds test data.

## Running Tests

### Run all API integration tests

```bash
npm run test:api
```

### Run tests in watch mode (for development)

```bash
npm run test:api:watch
```

### Run a specific test file

```bash
npm run test:api -- session.integration.test.js
```

## Cleanup

### Stop and remove test database

```bash
npm run test:db:down
```

## Test Structure

```
__tests__/
├── helpers/
│   └── db.js              # Database utilities (reset, seed, cleanup)
├── setup.js               # Global test setup
├── session.integration.test.js  # Session API tests
└── README.md              # This file
```

## Test Data

The test database is seeded with:

- 1 Game: "Test Jeopardy Game"
- 2 Categories: "Science", "History"
- 5 Questions with various point values
- 1 Daily Double question

## Writing New Tests

1. Import the test utilities:
```javascript
const { describe, it, expect, beforeEach } = require('vitest');
const request = require('supertest');
const app = require('../src/app.js');
const { cleanupSessions, getPrisma } = require('./helpers/db.js');
```

2. Use `cleanupSessions()` in `beforeEach` for test isolation
3. Use `getPrisma()` for direct database assertions
