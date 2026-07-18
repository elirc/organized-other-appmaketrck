/**
 * Validation Schemas
 * Joi schemas for request validation
 */

const Joi = require('joi');

/**
 * Game creation/update schema
 */
const gameSchema = Joi.object({
    title: Joi.string().min(1).max(255).required(),
    description: Joi.string().max(1000).allow('', null),
    isActive: Joi.boolean(),
    categories: Joi.array().items(
        Joi.object({
            name: Joi.string().min(1).max(100).required(),
            questions: Joi.array().items(
                Joi.object({
                    clueText: Joi.string().min(1).max(1000).required(),
                    answer: Joi.string().min(1).max(500).required(),
                    pointValue: Joi.number().integer().positive().required(),
                    isDailyDouble: Joi.boolean(),
                })
            ),
        })
    ),
});

/**
 * Category creation schema
 */
const categorySchema = Joi.object({
    name: Joi.string().min(1).max(100).required(),
    displayOrder: Joi.number().integer().min(0),
});

/**
 * Question creation schema
 */
const questionSchema = Joi.object({
    clueText: Joi.string().min(1).max(1000).required(),
    answer: Joi.string().min(1).max(500).required(),
    pointValue: Joi.number().integer().positive().required(),
    isDailyDouble: Joi.boolean(),
});

/**
 * Session creation schema
 */
const sessionSchema = Joi.object({
    gameId: Joi.number().integer().positive().required(),
});

/**
 * Player creation schema
 */
const playerSchema = Joi.object({
    name: Joi.string().min(1).max(50).required(),
});

/**
 * Answer submission schema
 */
const answerSchema = Joi.object({
    playerId: Joi.number().integer().positive().required(),
    questionId: Joi.number().integer().positive().required(),
    isCorrect: Joi.boolean().required(),
    response: Joi.string().max(500).allow('', null),
});

module.exports = {
    gameSchema,
    categorySchema,
    questionSchema,
    sessionSchema,
    playerSchema,
    answerSchema,
};
