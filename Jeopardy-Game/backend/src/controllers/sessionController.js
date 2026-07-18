/**
 * Session Controller
 * Handles HTTP requests for game session operations
 */

const sessionService = require('../services/sessionService');

/**
 * Create a new game session
 * POST /api/sessions
 */
const createSession = async (req, res, next) => {
    try {
        const { gameId } = req.body;
        const session = await sessionService.createSession(parseInt(gameId));
        res.status(201).json({ success: true, data: session });
    } catch (error) {
        next(error);
    }
};

/**
 * Get session by ID with full state
 * GET /api/sessions/:id
 */
const getSessionById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const session = await sessionService.getSessionById(parseInt(id));

        if (!session) {
            return res.status(404).json({
                success: false,
                error: 'Session not found'
            });
        }

        res.json({ success: true, data: session });
    } catch (error) {
        next(error);
    }
};

/**
 * Add a player to the session
 * POST /api/sessions/:id/players
 */
const addPlayer = async (req, res, next) => {
    try {
        const { id } = req.params;
        const playerData = req.body;
        const player = await sessionService.addPlayer(parseInt(id), playerData);
        res.status(201).json({ success: true, data: player });
    } catch (error) {
        next(error);
    }
};

/**
 * Select a question (mark it as active)
 * PUT /api/sessions/:id/select
 */
const selectQuestion = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { questionId } = req.body;
        const result = await sessionService.selectQuestion(parseInt(id), parseInt(questionId));
        res.json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

/**
 * Record a player's answer attempt
 * POST /api/sessions/:id/answer
 */
const submitAnswer = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { playerId, questionId, isCorrect, response } = req.body;
        const result = await sessionService.submitAnswer(
            parseInt(id),
            parseInt(playerId),
            parseInt(questionId),
            isCorrect,
            response
        );
        res.json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

/**
 * Manually adjust a player's score
 * PUT /api/sessions/:id/score
 */
const adjustScore = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { playerId, adjustment } = req.body;
        const result = await sessionService.adjustScore(
            parseInt(id),
            parseInt(playerId),
            parseInt(adjustment)
        );
        res.json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

/**
 * End the game session
 * PUT /api/sessions/:id/end
 */
const endSession = async (req, res, next) => {
    try {
        const { id } = req.params;
        const session = await sessionService.endSession(parseInt(id));
        res.json({ success: true, data: session });
    } catch (error) {
        next(error);
    }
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
