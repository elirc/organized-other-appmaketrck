/**
 * Session Service
 * Business logic for game session management and gameplay
 */

const prisma = require('../config/database');

/**
 * Create a new game session
 */
const createSession = async (gameId) => {
    // Verify game exists
    const game = await prisma.game.findUnique({
        where: { id: gameId },
    });

    if (!game) {
        throw new Error('Game not found');
    }

    return prisma.gameSession.create({
        data: {
            gameId,
            status: 'WAITING',
            rounds: {
                create: [
                    { roundType: 'JEOPARDY' },
                    { roundType: 'DOUBLE_JEOPARDY' },
                    { roundType: 'FINAL_JEOPARDY' },
                ],
            },
        },
        include: {
            game: {
                include: {
                    categories: {
                        include: { questions: true },
                    },
                },
            },
            players: true,
            rounds: true,
        },
    });
};

/**
 * Get session by ID with full state
 */
const getSessionById = async (id) => {
    return prisma.gameSession.findUnique({
        where: { id },
        include: {
            game: {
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
            },
            players: {
                orderBy: { displayOrder: 'asc' },
                include: {
                    answerAttempts: true,
                },
            },
            rounds: true,
        },
    });
};

/**
 * Add a player to the session
 */
const addPlayer = async (sessionId, playerData) => {
    const { name } = playerData;

    // Get next display order
    const lastPlayer = await prisma.player.findFirst({
        where: { sessionId },
        orderBy: { displayOrder: 'desc' },
    });

    return prisma.player.create({
        data: {
            sessionId,
            name,
            score: 0,
            displayOrder: (lastPlayer?.displayOrder || 0) + 1,
        },
    });
};

/**
 * Select a question (for tracking purposes)
 */
const selectQuestion = async (sessionId, questionId) => {
    // Verify session exists and is in progress
    const session = await prisma.gameSession.findUnique({
        where: { id: sessionId },
    });

    if (!session) {
        throw new Error('Session not found');
    }

    // Update session status if needed
    if (session.status === 'WAITING') {
        await prisma.gameSession.update({
            where: { id: sessionId },
            data: { status: 'IN_PROGRESS' },
        });
    }

    // Get the question
    const question = await prisma.question.findUnique({
        where: { id: questionId },
        include: { category: true },
    });

    return {
        question,
        sessionId,
    };
};

/**
 * Submit an answer and update player score
 */
const submitAnswer = async (sessionId, playerId, questionId, isCorrect, response) => {
    // Get the question to determine points
    const question = await prisma.question.findUnique({
        where: { id: questionId },
    });

    if (!question) {
        throw new Error('Question not found');
    }

    const pointsAwarded = isCorrect ? question.pointValue : -question.pointValue;

    // Create answer attempt and update player score in a transaction
    const [answerAttempt, player] = await prisma.$transaction([
        prisma.answerAttempt.create({
            data: {
                playerId,
                questionId,
                response,
                isCorrect,
                pointsAwarded,
            },
        }),
        prisma.player.update({
            where: { id: playerId },
            data: {
                score: {
                    increment: pointsAwarded,
                },
            },
        }),
    ]);

    return {
        answerAttempt,
        player,
        pointsAwarded,
    };
};

/**
 * Manually adjust a player's score
 */
const adjustScore = async (sessionId, playerId, adjustment) => {
    return prisma.player.update({
        where: { id: playerId },
        data: {
            score: {
                increment: adjustment,
            },
        },
    });
};

/**
 * End the game session
 */
const endSession = async (id) => {
    return prisma.gameSession.update({
        where: { id },
        data: {
            status: 'COMPLETED',
            endedAt: new Date(),
        },
        include: {
            players: {
                orderBy: { score: 'desc' },
            },
        },
    });
};

module.exports = {
    createSession,
    getSessionById,
    addPlayer,
    selectQuestion,
    submitAnswer,
    adjustScore,
    endSession,
};
