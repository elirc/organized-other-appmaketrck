/**
 * E2E Test Constants
 * Static values for E2E test assertions that don't depend on database IDs
 *
 * Use this file when you need predictable values for test assertions.
 * For actual database IDs, use the e2e-fixtures.json file (generated at seed time)
 * or query by slug.
 */

const E2E_GAME = {
    slug: 'e2e-test-game',
    title: 'E2E Test Game',
    description: 'Deterministic game for automated E2E testing',
};

const CATEGORIES = {
    SCIENCE: { name: 'Science', displayOrder: 1 },
    HISTORY: { name: 'History', displayOrder: 2 },
    GEOGRAPHY: { name: 'Geography', displayOrder: 3 },
    LITERATURE: { name: 'Literature', displayOrder: 4 },
    SPORTS: { name: 'Sports', displayOrder: 5 },
    MOVIES: { name: 'Movies', displayOrder: 6 },
};

const CATEGORY_ORDER = ['Science', 'History', 'Geography', 'Literature', 'Sports', 'Movies'];

const POINT_VALUES = [200, 400, 600, 800, 1000];

/**
 * Daily Double Configuration
 * Location: Geography category, $600 question
 */
const DAILY_DOUBLE = {
    categoryName: 'Geography',
    categoryIndex: 2, // 0-indexed
    pointValue: 600,
    rowIndex: 2, // 0-indexed ($600 is the 3rd row)
    clue: 'This river flows through Paris',
    answer: 'What is the Seine?',
};

/**
 * Sample questions with known answers for test assertions
 * Format: { categoryName, pointValue, clue, answer }
 */
const KNOWN_QUESTIONS = {
    // Easy questions ($200) - good for positive scoring tests
    science_200: {
        categoryName: 'Science',
        pointValue: 200,
        clue: 'This planet is closest to the Sun',
        answer: 'What is Mercury?',
    },
    history_200: {
        categoryName: 'History',
        pointValue: 200,
        clue: 'This year Columbus reached the Americas',
        answer: 'What is 1492?',
    },
    geography_200: {
        categoryName: 'Geography',
        pointValue: 200,
        clue: 'This ocean is the largest on Earth',
        answer: 'What is the Pacific?',
    },

    // Medium questions ($600) - includes Daily Double
    geography_600_daily_double: {
        categoryName: 'Geography',
        pointValue: 600,
        clue: 'This river flows through Paris',
        answer: 'What is the Seine?',
        isDailyDouble: true,
    },

    // Hard questions ($1000) - good for high-stakes tests
    science_1000: {
        categoryName: 'Science',
        pointValue: 1000,
        clue: 'This is the chemical symbol for water',
        answer: 'What is H2O?',
    },
    movies_1000: {
        categoryName: 'Movies',
        pointValue: 1000,
        clue: 'This 1994 film is set in Shawshank prison',
        answer: 'What is The Shawshank Redemption?',
    },
};

/**
 * Test scenarios with expected scoring outcomes
 */
const SCORING_SCENARIOS = {
    // Single correct answer
    correctAnswer: {
        questionKey: 'science_200',
        isCorrect: true,
        expectedPointChange: +200,
    },
    // Single incorrect answer
    incorrectAnswer: {
        questionKey: 'science_200',
        isCorrect: false,
        expectedPointChange: -200,
    },
    // High value correct
    highValueCorrect: {
        questionKey: 'science_1000',
        isCorrect: true,
        expectedPointChange: +1000,
    },
    // High value incorrect
    highValueIncorrect: {
        questionKey: 'science_1000',
        isCorrect: false,
        expectedPointChange: -1000,
    },
    // Daily Double correct
    dailyDoubleCorrect: {
        questionKey: 'geography_600_daily_double',
        isCorrect: true,
        expectedPointChange: +600,
    },
};

/**
 * Total statistics for validation
 */
const TOTALS = {
    categories: 6,
    questionsPerCategory: 5,
    totalQuestions: 30,
    dailyDoubles: 1,
    totalPointsAvailable: 6 * (200 + 400 + 600 + 800 + 1000), // 18,000
};

module.exports = {
    E2E_GAME,
    CATEGORIES,
    CATEGORY_ORDER,
    POINT_VALUES,
    DAILY_DOUBLE,
    KNOWN_QUESTIONS,
    SCORING_SCENARIOS,
    TOTALS,
};
