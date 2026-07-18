/**
 * Session Routes
 * API endpoints for game session management
 */

const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const validate = require('../middleware/validate');
const { sessionSchema, playerSchema, answerSchema } = require('../utils/validationSchemas');

// POST /api/sessions - Create new session
router.post('/', validate(sessionSchema), sessionController.createSession);

// GET /api/sessions/:id - Get session by ID
router.get('/:id', sessionController.getSessionById);

// POST /api/sessions/:id/players - Add player to session
router.post('/:id/players', validate(playerSchema), sessionController.addPlayer);

// PUT /api/sessions/:id/select - Select a question
router.put('/:id/select', sessionController.selectQuestion);

// POST /api/sessions/:id/answer - Submit answer
router.post('/:id/answer', validate(answerSchema), sessionController.submitAnswer);

// PUT /api/sessions/:id/score - Adjust score
router.put('/:id/score', sessionController.adjustScore);

// PUT /api/sessions/:id/end - End session
router.put('/:id/end', sessionController.endSession);

module.exports = router;
