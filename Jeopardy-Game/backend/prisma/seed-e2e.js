/**
 * E2E Test Seed Script
 * Creates deterministic test data for automated E2E tests
 *
 * Run with: npm run db:seed:e2e
 *
 * DATA STRUCTURE:
 * - 1 Game: "E2E Test Game" (slug: "e2e-test-game")
 * - 6 Categories (displayOrder 1-6)
 * - 5 Questions per category ($200, $400, $600, $800, $1000)
 * - 1 Daily Double: Geography category, $600 question
 *
 * IMPORTANT: All answers follow the pattern "What is [Answer]?" or "Who is [Answer]?"
 * This allows tests to predictably verify scoring.
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// ============================================
// E2E TEST DATA CONSTANTS
// ============================================

const E2E_GAME_SLUG = 'e2e-test-game';
const E2E_GAME_TITLE = 'E2E Test Game';
const POINT_VALUES = [200, 400, 600, 800, 1000];

// Daily Double location (0-indexed)
const DAILY_DOUBLE_CATEGORY_INDEX = 2; // Geography (3rd category)
const DAILY_DOUBLE_POINT_VALUE = 600;  // $600 question

/**
 * Category definitions with questions
 * Each category has exactly 5 questions at standard point values
 * Answers are simple and predictable for test assertions
 */
const CATEGORIES = [
    {
        name: 'Science',
        displayOrder: 1,
        questions: [
            { clue: 'This planet is closest to the Sun', answer: 'What is Mercury?' },
            { clue: 'This gas makes up about 78% of Earth\'s atmosphere', answer: 'What is Nitrogen?' },
            { clue: 'This organ pumps blood through the body', answer: 'What is the Heart?' },
            { clue: 'This scientist discovered penicillin', answer: 'Who is Alexander Fleming?' },
            { clue: 'This is the chemical symbol for water', answer: 'What is H2O?' },
        ],
    },
    {
        name: 'History',
        displayOrder: 2,
        questions: [
            { clue: 'This year Columbus reached the Americas', answer: 'What is 1492?' },
            { clue: 'This president freed the slaves', answer: 'Who is Abraham Lincoln?' },
            { clue: 'This ancient empire built the Colosseum', answer: 'What is Rome?' },
            { clue: 'This war was fought from 1914 to 1918', answer: 'What is World War I?' },
            { clue: 'This queen ruled England for 63 years until 1901', answer: 'Who is Queen Victoria?' },
        ],
    },
    {
        name: 'Geography',
        displayOrder: 3,
        questions: [
            { clue: 'This ocean is the largest on Earth', answer: 'What is the Pacific?' },
            { clue: 'This country has the largest population', answer: 'What is China?' },
            { clue: 'This river flows through Paris', answer: 'What is the Seine?' }, // DAILY DOUBLE
            { clue: 'This is the capital of Japan', answer: 'What is Tokyo?' },
            { clue: 'This desert is located in northern Africa', answer: 'What is the Sahara?' },
        ],
    },
    {
        name: 'Literature',
        displayOrder: 4,
        questions: [
            { clue: 'This author wrote "Pride and Prejudice"', answer: 'Who is Jane Austen?' },
            { clue: 'This play features the character Hamlet', answer: 'What is Hamlet?' },
            { clue: 'This book begins "It was the best of times"', answer: 'What is A Tale of Two Cities?' },
            { clue: 'This author created Sherlock Holmes', answer: 'Who is Arthur Conan Doyle?' },
            { clue: 'This Greek epic tells of the Trojan War', answer: 'What is The Iliad?' },
        ],
    },
    {
        name: 'Sports',
        displayOrder: 5,
        questions: [
            { clue: 'This sport uses a shuttlecock', answer: 'What is Badminton?' },
            { clue: 'This country hosted the 2016 Summer Olympics', answer: 'What is Brazil?' },
            { clue: 'This player has won the most Grand Slam titles in tennis', answer: 'Who is Novak Djokovic?' },
            { clue: 'This is the national sport of Canada', answer: 'What is Lacrosse?' },
            { clue: 'This team has won the most Super Bowls', answer: 'What is the New England Patriots?' },
        ],
    },
    {
        name: 'Movies',
        displayOrder: 6,
        questions: [
            { clue: 'This film features the line "I\'ll be back"', answer: 'What is The Terminator?' },
            { clue: 'This director made "Jaws" and "E.T."', answer: 'Who is Steven Spielberg?' },
            { clue: 'This animated film features a lion named Simba', answer: 'What is The Lion King?' },
            { clue: 'This actor played Iron Man in the MCU', answer: 'Who is Robert Downey Jr?' },
            { clue: 'This 1994 film is set in Shawshank prison', answer: 'What is The Shawshank Redemption?' },
        ],
    },
];

/**
 * Main seeding function
 * Cleans up existing E2E data and creates fresh deterministic data
 */
async function seedE2EData() {
    console.log('🧪 Seeding E2E test data...\n');

    // Step 1: Clean up any existing E2E game
    const existingGame = await prisma.game.findUnique({
        where: { slug: E2E_GAME_SLUG },
    });

    if (existingGame) {
        console.log('🗑️  Removing existing E2E game...');
        await prisma.game.delete({
            where: { slug: E2E_GAME_SLUG },
        });
    }

    // Step 2: Create the E2E game with all categories and questions
    console.log('📝 Creating E2E Test Game...');

    const game = await prisma.game.create({
        data: {
            title: E2E_GAME_TITLE,
            slug: E2E_GAME_SLUG,
            description: 'Deterministic game for automated E2E testing',
            isActive: true,
            categories: {
                create: CATEGORIES.map((category, categoryIndex) => ({
                    name: category.name,
                    displayOrder: category.displayOrder,
                    questions: {
                        create: category.questions.map((q, questionIndex) => {
                            const pointValue = POINT_VALUES[questionIndex];
                            const isDailyDouble =
                                categoryIndex === DAILY_DOUBLE_CATEGORY_INDEX &&
                                pointValue === DAILY_DOUBLE_POINT_VALUE;

                            return {
                                clueText: q.clue,
                                answer: q.answer,
                                pointValue: pointValue,
                                isDailyDouble: isDailyDouble,
                            };
                        }),
                    },
                })),
            },
        },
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

    // Step 3: Generate fixtures manifest
    const fixtures = generateFixturesManifest(game);

    // Step 4: Output summary
    printSummary(game, fixtures);

    return { game, fixtures };
}

/**
 * Generate a fixtures manifest with all IDs for test reference
 */
function generateFixturesManifest(game) {
    const fixtures = {
        game: {
            id: game.id,
            slug: E2E_GAME_SLUG,
            title: E2E_GAME_TITLE,
        },
        categories: {},
        questions: {},
        dailyDouble: null,
        pointValues: POINT_VALUES,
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
                clueText: question.clueText,
                answer: question.answer,
                isDailyDouble: question.isDailyDouble,
            };

            if (question.isDailyDouble) {
                fixtures.dailyDouble = fixtures.questions[key];
            }
        });
    });

    return fixtures;
}

/**
 * Print a summary of the seeded data
 */
function printSummary(game, fixtures) {
    console.log('\n✅ E2E Test Data Created Successfully!\n');
    console.log('=' .repeat(50));
    console.log(`Game: ${game.title} (ID: ${game.id})`);
    console.log(`Slug: ${E2E_GAME_SLUG}`);
    console.log(`Categories: ${game.categories.length}`);
    console.log(`Questions: ${game.categories.reduce((sum, c) => sum + c.questions.length, 0)}`);
    console.log('=' .repeat(50));

    console.log('\n📋 Categories:');
    game.categories.forEach((category) => {
        console.log(`  ${category.displayOrder}. ${category.name} (ID: ${category.id})`);
    });

    console.log('\n🎯 Daily Double:');
    console.log(`  Category: ${fixtures.dailyDouble.categoryName}`);
    console.log(`  Point Value: $${fixtures.dailyDouble.pointValue}`);
    console.log(`  Question ID: ${fixtures.dailyDouble.id}`);
    console.log(`  Clue: "${fixtures.dailyDouble.clueText}"`);
    console.log(`  Answer: "${fixtures.dailyDouble.answer}"`);

    console.log('\n📦 Fixtures Reference:');
    console.log('  Import in tests: const fixtures = require("./fixtures/e2e-fixtures.json")');
    console.log('  Or use: GET /api/games?slug=e2e-test-game');

    console.log('\n🎉 E2E seeding complete!\n');
}

/**
 * Export the seeded data as JSON fixture file
 */
async function exportFixtures(fixtures) {
    const fs = require('fs');
    const path = require('path');

    const fixturesDir = path.join(__dirname, '..', '__tests__', 'fixtures');

    // Create fixtures directory if it doesn't exist
    if (!fs.existsSync(fixturesDir)) {
        fs.mkdirSync(fixturesDir, { recursive: true });
    }

    const fixturesPath = path.join(fixturesDir, 'e2e-fixtures.json');
    fs.writeFileSync(fixturesPath, JSON.stringify(fixtures, null, 2));

    console.log(`📁 Fixtures exported to: ${fixturesPath}`);
}

// Main execution
async function main() {
    try {
        const { game, fixtures } = await seedE2EData();
        await exportFixtures(fixtures);
    } catch (error) {
        console.error('❌ E2E seeding failed:', error);
        throw error;
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

// Export for use in tests
module.exports = {
    seedE2EData,
    E2E_GAME_SLUG,
    E2E_GAME_TITLE,
    POINT_VALUES,
    DAILY_DOUBLE_CATEGORY_INDEX,
    DAILY_DOUBLE_POINT_VALUE,
    CATEGORIES,
};
