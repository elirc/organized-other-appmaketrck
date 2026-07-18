/**
 * Game Service
 * Business logic for game CRUD operations
 */

const prisma = require('../config/database');

/**
 * Get all games (basic info only)
 */
const getAllGames = async () => {
    return prisma.game.findMany({
        where: { isActive: true },
        orderBy: { createdAt: 'desc' },
        include: {
            _count: {
                select: { categories: true },
            },
        },
    });
};

/**
 * Get a game by ID with all categories and questions
 */
const getGameById = async (id) => {
    return prisma.game.findUnique({
        where: { id },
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
};

/**
 * Get a game by slug with all categories and questions
 * Used for test fixtures to get games by stable identifier
 */
const getGameBySlug = async (slug) => {
    return prisma.game.findUnique({
        where: { slug },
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
};

/**
 * Create a new game
 */
const createGame = async (data) => {
    const { title, description, categories } = data;

    return prisma.game.create({
        data: {
            title,
            description,
            categories: categories ? {
                create: categories.map((cat, index) => ({
                    name: cat.name,
                    displayOrder: index + 1,
                    questions: cat.questions ? {
                        create: cat.questions.map((q) => ({
                            clueText: q.clueText,
                            answer: q.answer,
                            pointValue: q.pointValue,
                            isDailyDouble: q.isDailyDouble || false,
                        })),
                    } : undefined,
                })),
            } : undefined,
        },
        include: {
            categories: {
                include: { questions: true },
            },
        },
    });
};

/**
 * Update a game
 */
const updateGame = async (id, data) => {
    const { title, description, isActive } = data;

    return prisma.game.update({
        where: { id },
        data: {
            ...(title !== undefined && { title }),
            ...(description !== undefined && { description }),
            ...(isActive !== undefined && { isActive }),
        },
    });
};

/**
 * Delete a game (soft delete by setting isActive to false)
 */
const deleteGame = async (id) => {
    return prisma.game.update({
        where: { id },
        data: { isActive: false },
    });
};

/**
 * Add a category to a game
 */
const addCategory = async (gameId, categoryData) => {
    const { name, displayOrder } = categoryData;

    // Get the next display order if not provided
    let order = displayOrder;
    if (order === undefined) {
        const lastCategory = await prisma.category.findFirst({
            where: { gameId },
            orderBy: { displayOrder: 'desc' },
        });
        order = (lastCategory?.displayOrder || 0) + 1;
    }

    return prisma.category.create({
        data: {
            gameId,
            name,
            displayOrder: order,
        },
    });
};

module.exports = {
    getAllGames,
    getGameById,
    getGameBySlug,
    createGame,
    updateGame,
    deleteGame,
    addCategory,
};
