/**
 * Game Controller
 * Handles HTTP requests for game CRUD operations
 */

const gameService = require('../services/gameService');

/**
 * Get all games
 * GET /api/games
 * GET /api/games?slug=e2e-test-game (filter by slug for test fixtures)
 */
const getAllGames = async (req, res, next) => {
    try {
        const { slug } = req.query;

        // If slug is provided, return single game by slug
        if (slug) {
            const game = await gameService.getGameBySlug(slug);
            if (!game) {
                return res.status(404).json({
                    success: false,
                    error: `Game with slug "${slug}" not found`
                });
            }
            return res.json({ success: true, data: game });
        }

        // Otherwise return all games
        const games = await gameService.getAllGames();
        res.json({ success: true, data: games });
    } catch (error) {
        next(error);
    }
};

/**
 * Get a single game by ID with categories and questions
 * GET /api/games/:id
 */
const getGameById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const game = await gameService.getGameById(parseInt(id));

        if (!game) {
            return res.status(404).json({
                success: false,
                error: 'Game not found'
            });
        }

        res.json({ success: true, data: game });
    } catch (error) {
        next(error);
    }
};

/**
 * Create a new game
 * POST /api/games
 */
const createGame = async (req, res, next) => {
    try {
        const gameData = req.body;
        const game = await gameService.createGame(gameData);
        res.status(201).json({ success: true, data: game });
    } catch (error) {
        next(error);
    }
};

/**
 * Update an existing game
 * PUT /api/games/:id
 */
const updateGame = async (req, res, next) => {
    try {
        const { id } = req.params;
        const gameData = req.body;
        const game = await gameService.updateGame(parseInt(id), gameData);
        res.json({ success: true, data: game });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a game
 * DELETE /api/games/:id
 */
const deleteGame = async (req, res, next) => {
    try {
        const { id } = req.params;
        await gameService.deleteGame(parseInt(id));
        res.json({ success: true, message: 'Game deleted successfully' });
    } catch (error) {
        next(error);
    }
};

/**
 * Add a category to a game
 * POST /api/games/:id/categories
 */
const addCategory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const categoryData = req.body;
        const category = await gameService.addCategory(parseInt(id), categoryData);
        res.status(201).json({ success: true, data: category });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllGames,
    getGameById,
    createGame,
    updateGame,
    deleteGame,
    addCategory,
};
