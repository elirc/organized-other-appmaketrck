/**
 * Database Test Helpers
 * Utilities for managing test database state
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
    log: ['error'],
});

/**
 * Reset database - truncate all tables and reseed
 */
async function resetDatabase() {
    // Delete in order respecting foreign key constraints
    await prisma.answerAttempt.deleteMany();
    await prisma.round.deleteMany();
    await prisma.player.deleteMany();
    await prisma.gameSession.deleteMany();
    await prisma.question.deleteMany();
    await prisma.category.deleteMany();
    await prisma.game.deleteMany();

    // Seed test data
    await seedTestData();
}

/**
 * Seed minimal test data
 */
async function seedTestData() {
    // Create a test game with categories and questions
    const game = await prisma.game.create({
        data: {
            title: 'Test Jeopardy Game',
            description: 'A game for testing purposes',
            isActive: true,
            categories: {
                create: [
                    {
                        name: 'Science',
                        displayOrder: 1,
                        questions: {
                            create: [
                                {
                                    clueText: 'This planet is known as the Red Planet',
                                    answer: 'What is Mars?',
                                    pointValue: 200,
                                    isDailyDouble: false,
                                },
                                {
                                    clueText: 'This element has the chemical symbol H',
                                    answer: 'What is Hydrogen?',
                                    pointValue: 400,
                                    isDailyDouble: false,
                                },
                                {
                                    clueText: 'This force keeps us on the ground',
                                    answer: 'What is Gravity?',
                                    pointValue: 600,
                                    isDailyDouble: true,
                                },
                            ],
                        },
                    },
                    {
                        name: 'History',
                        displayOrder: 2,
                        questions: {
                            create: [
                                {
                                    clueText: 'This war began in 1939',
                                    answer: 'What is World War II?',
                                    pointValue: 200,
                                    isDailyDouble: false,
                                },
                                {
                                    clueText: 'This document was signed in 1776',
                                    answer: 'What is the Declaration of Independence?',
                                    pointValue: 400,
                                    isDailyDouble: false,
                                },
                            ],
                        },
                    },
                ],
            },
        },
        include: {
            categories: {
                include: {
                    questions: true,
                },
            },
        },
    });

    return game;
}

/**
 * Get the Prisma client instance
 */
function getPrisma() {
    return prisma;
}

/**
 * Disconnect from database
 */
async function disconnectDatabase() {
    await prisma.$disconnect();
}

/**
 * Clean up specific tables (for per-test cleanup)
 */
async function cleanupSessions() {
    await prisma.answerAttempt.deleteMany();
    await prisma.round.deleteMany();
    await prisma.player.deleteMany();
    await prisma.gameSession.deleteMany();
}

// ============================================
// E2E FIXTURE HELPERS
// ============================================

const E2E_CONSTANTS = require('../fixtures/e2e-constants.js');

/**
 * Get the E2E test game by slug
 * Returns the game with all categories and questions
 */
async function getE2EGame() {
    const game = await prisma.game.findUnique({
        where: { slug: E2E_CONSTANTS.E2E_GAME.slug },
        include: {
            categories: {
                orderBy: { displayOrder: 'asc' },
                include: {
                    questions: {
                        orderBy: { pointValue: 'asc' },
                    },
                },
            },
        },
    });

    if (!game) {
        throw new Error(
            `E2E Game not found. Run "npm run test:db:seed:e2e" to create it.`
        );
    }

    return game;
}

/**
 * Get a specific question from the E2E game
 * @param {string} categoryName - Category name (e.g., "Science")
 * @param {number} pointValue - Point value (e.g., 200)
 */
async function getE2EQuestion(categoryName, pointValue) {
    const game = await getE2EGame();

    const category = game.categories.find(
        (c) => c.name.toLowerCase() === categoryName.toLowerCase()
    );

    if (!category) {
        throw new Error(`Category "${categoryName}" not found in E2E game`);
    }

    const question = category.questions.find((q) => q.pointValue === pointValue);

    if (!question) {
        throw new Error(
            `Question with point value ${pointValue} not found in category "${categoryName}"`
        );
    }

    return question;
}

/**
 * Get the Daily Double question from the E2E game
 */
async function getE2EDailyDouble() {
    return getE2EQuestion(
        E2E_CONSTANTS.DAILY_DOUBLE.categoryName,
        E2E_CONSTANTS.DAILY_DOUBLE.pointValue
    );
}

/**
 * Seed E2E data (calls the seed script programmatically)
 */
async function seedE2EData() {
    const { seedE2EData: seedFn } = require('../../prisma/seed-e2e.js');
    return seedFn();
}

/**
 * Reset database and seed with E2E data
 */
async function resetDatabaseWithE2E() {
    // Delete in order respecting foreign key constraints
    await prisma.answerAttempt.deleteMany();
    await prisma.round.deleteMany();
    await prisma.player.deleteMany();
    await prisma.gameSession.deleteMany();
    await prisma.question.deleteMany();
    await prisma.category.deleteMany();
    await prisma.game.deleteMany();

    // Seed E2E data
    const { game, fixtures } = await seedE2EData();
    return { game, fixtures };
}

/**
 * Get live fixtures (IDs populated from current database state)
 */
async function getLiveE2EFixtures() {
    const game = await getE2EGame();

    const fixtures = {
        game: {
            id: game.id,
            slug: game.slug,
            title: game.title,
        },
        categories: {},
        questions: {},
        dailyDouble: null,
    };

    game.categories.forEach((category) => {
        fixtures.categories[category.name.toLowerCase()] = {
            id: category.id,
            name: category.name,
            displayOrder: category.displayOrder,
        };

        category.questions.forEach((question) => {
            const key = `${category.name.toLowerCase()}_${question.pointValue}`;
            fixtures.questions[key] = {
                id: question.id,
                categoryId: category.id,
                categoryName: category.name,
                pointValue: question.pointValue,
                isDailyDouble: question.isDailyDouble,
            };

            if (question.isDailyDouble) {
                fixtures.dailyDouble = fixtures.questions[key];
            }
        });
    });

    return fixtures;
}

module.exports = {
    // Original helpers
    resetDatabase,
    seedTestData,
    getPrisma,
    disconnectDatabase,
    cleanupSessions,
    prisma,

    // E2E helpers
    getE2EGame,
    getE2EQuestion,
    getE2EDailyDouble,
    seedE2EData,
    resetDatabaseWithE2E,
    getLiveE2EFixtures,

    // Constants re-export
    E2E_CONSTANTS,
};
