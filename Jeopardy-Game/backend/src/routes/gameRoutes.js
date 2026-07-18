/**
 * Game Routes
 * API endpoints for game CRUD operations
 */

const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');
const validate = require('../middleware/validate');
const { gameSchema, categorySchema } = require('../utils/validationSchemas');

// GET /api/games - Get all games
router.get('/', gameController.getAllGames);

// GET /api/games/:id - Get game by ID
router.get('/:id', gameController.getGameById);

// POST /api/games - Create new game
router.post('/', validate(gameSchema), gameController.createGame);

// PUT /api/games/:id - Update game
router.put('/:id', gameController.updateGame);

// DELETE /api/games/:id - Delete game
router.delete('/:id', gameController.deleteGame);

// POST /api/games/:id/categories - Add category to game
router.post('/:id/categories', validate(categorySchema), gameController.addCategory);

module.exports = router;
