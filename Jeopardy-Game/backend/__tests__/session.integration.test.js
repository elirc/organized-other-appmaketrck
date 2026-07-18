/**
 * Session API Integration Tests
 * Tests the session endpoints end-to-end against Express app
 */

const { describe, it, expect, beforeEach } = require('vitest');
const request = require('supertest');
const app = require('../src/app.js');
const { cleanupSessions, getPrisma } = require('./helpers/db.js');

const prisma = getPrisma();

describe('Session API Integration Tests', () => {
    // Clean up sessions before each test for isolation
    beforeEach(async () => {
        await cleanupSessions();
    });

    describe('POST /api/sessions - Create Session', () => {
        it('should create a session from a known seeded game', async () => {
            const response = await request(app)
                .post('/api/sessions')
                .send({ gameId: 1 })
                .expect('Content-Type', /json/)
                .expect(201);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toBeDefined();
            expect(response.body.data.gameId).toBe(1);
            expect(response.body.data.status).toBe('WAITING');
            expect(response.body.data.rounds).toHaveLength(3);
            expect(response.body.data.game.title).toBe('Test Jeopardy Game');
        });

        it('should return 500 for non-existent game', async () => {
            const response = await request(app)
                .post('/api/sessions')
                .send({ gameId: 9999 })
                .expect(500);

            expect(response.body.success).toBe(false);
        });

        it('should include game categories and questions in response', async () => {
            const response = await request(app)
                .post('/api/sessions')
                .send({ gameId: 1 })
                .expect(201);

            const { game } = response.body.data;
            expect(game.categories).toBeDefined();
            expect(game.categories.length).toBeGreaterThan(0);
            expect(game.categories[0].questions).toBeDefined();
            expect(game.categories[0].questions.length).toBeGreaterThan(0);
        });
    });

    describe('POST /api/sessions/:id/players - Add Players', () => {
        let sessionId;

        beforeEach(async () => {
            // Create a session first
            const response = await request(app)
                .post('/api/sessions')
                .send({ gameId: 1 });
            sessionId = response.body.data.id;
        });

        it('should add a player to an existing session', async () => {
            const response = await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({ name: 'Player 1' })
                .expect('Content-Type', /json/)
                .expect(201);

            expect(response.body.success).toBe(true);
            expect(response.body.data.name).toBe('Player 1');
            expect(response.body.data.score).toBe(0);
            expect(response.body.data.sessionId).toBe(sessionId);
            expect(response.body.data.displayOrder).toBe(1);
        });

        it('should add multiple players with correct display order', async () => {
            await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({ name: 'Alice' })
                .expect(201);

            const response2 = await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({ name: 'Bob' })
                .expect(201);

            const response3 = await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({ name: 'Charlie' })
                .expect(201);

            expect(response2.body.data.displayOrder).toBe(2);
            expect(response3.body.data.displayOrder).toBe(3);
        });

        it('should return 400 for missing player name', async () => {
            const response = await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({})
                .expect(400);

            expect(response.body.success).toBe(false);
        });
    });

    describe('POST /api/sessions/:id/answer - Submit Answer', () => {
        let sessionId;
        let playerId;

        beforeEach(async () => {
            // Create session
            const sessionRes = await request(app)
                .post('/api/sessions')
                .send({ gameId: 1 });
            sessionId = sessionRes.body.data.id;

            // Add a player
            const playerRes = await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({ name: 'Test Player' });
            playerId = playerRes.body.data.id;
        });

        it('should award points for correct answer', async () => {
            const response = await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({
                    playerId: playerId,
                    questionId: 1, // 200 point question
                    isCorrect: true,
                    response: 'What is Mars?',
                })
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.pointsAwarded).toBe(200);
            expect(response.body.data.player.score).toBe(200);
            expect(response.body.data.answerAttempt.isCorrect).toBe(true);
        });

        it('should deduct points for incorrect answer', async () => {
            const response = await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({
                    playerId: playerId,
                    questionId: 2, // 400 point question
                    isCorrect: false,
                    response: 'What is Oxygen?',
                })
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.pointsAwarded).toBe(-400);
            expect(response.body.data.player.score).toBe(-400);
            expect(response.body.data.answerAttempt.isCorrect).toBe(false);
        });

        it('should accumulate score across multiple answers', async () => {
            // Correct answer: +200
            await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({
                    playerId: playerId,
                    questionId: 1,
                    isCorrect: true,
                })
                .expect(200);

            // Incorrect answer: -400
            await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({
                    playerId: playerId,
                    questionId: 2,
                    isCorrect: false,
                })
                .expect(200);

            // Correct answer: +600 (Daily Double)
            const response = await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({
                    playerId: playerId,
                    questionId: 3,
                    isCorrect: true,
                })
                .expect(200);

            // Final score: 200 - 400 + 600 = 400
            expect(response.body.data.player.score).toBe(400);
        });

        it('should track answer attempts in database', async () => {
            await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({
                    playerId: playerId,
                    questionId: 1,
                    isCorrect: true,
                    response: 'What is Mars?',
                });

            // Verify in database
            const attempts = await prisma.answerAttempt.findMany({
                where: { playerId: playerId },
            });

            expect(attempts).toHaveLength(1);
            expect(attempts[0].questionId).toBe(1);
            expect(attempts[0].isCorrect).toBe(true);
            expect(attempts[0].pointsAwarded).toBe(200);
        });

        it('should update session status to IN_PROGRESS on first answer', async () => {
            // First, select a question to trigger status change
            await request(app)
                .put(`/api/sessions/${sessionId}/select`)
                .send({ questionId: 1 });

            // Check session status
            const sessionRes = await request(app)
                .get(`/api/sessions/${sessionId}`)
                .expect(200);

            expect(sessionRes.body.data.status).toBe('IN_PROGRESS');
        });
    });

    describe('PUT /api/sessions/:id/end - End Session', () => {
        let sessionId;
        let playerId;

        beforeEach(async () => {
            // Create session
            const sessionRes = await request(app)
                .post('/api/sessions')
                .send({ gameId: 1 });
            sessionId = sessionRes.body.data.id;

            // Add a player
            const playerRes = await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({ name: 'Test Player' });
            playerId = playerRes.body.data.id;

            // Submit an answer to have some score
            await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({
                    playerId: playerId,
                    questionId: 1,
                    isCorrect: true,
                });
        });

        it('should end the session and return final scores', async () => {
            const response = await request(app)
                .put(`/api/sessions/${sessionId}/end`)
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.status).toBe('COMPLETED');
            expect(response.body.data.endedAt).toBeDefined();
            expect(response.body.data.players).toBeDefined();
            expect(response.body.data.players[0].score).toBe(200);
        });

        it('should return players sorted by score descending', async () => {
            // Add another player
            const player2Res = await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({ name: 'Player 2' });

            // Give player 2 a higher score
            await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({
                    playerId: player2Res.body.data.id,
                    questionId: 2,
                    isCorrect: true, // +400
                });

            const response = await request(app)
                .put(`/api/sessions/${sessionId}/end`)
                .expect(200);

            const players = response.body.data.players;
            expect(players[0].score).toBeGreaterThanOrEqual(players[1].score);
            expect(players[0].name).toBe('Player 2'); // 400 points
            expect(players[1].name).toBe('Test Player'); // 200 points
        });

        it('should set endedAt timestamp', async () => {
            const beforeEnd = new Date();

            const response = await request(app)
                .put(`/api/sessions/${sessionId}/end`)
                .expect(200);

            const endedAt = new Date(response.body.data.endedAt);
            expect(endedAt.getTime()).toBeGreaterThanOrEqual(beforeEnd.getTime());
        });
    });

    describe('GET /api/sessions/:id - Get Session State', () => {
        let sessionId;

        beforeEach(async () => {
            const response = await request(app)
                .post('/api/sessions')
                .send({ gameId: 1 });
            sessionId = response.body.data.id;
        });

        it('should return full session state with game data', async () => {
            const response = await request(app)
                .get(`/api/sessions/${sessionId}`)
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.id).toBe(sessionId);
            expect(response.body.data.game).toBeDefined();
            expect(response.body.data.game.categories).toBeDefined();
            expect(response.body.data.players).toBeDefined();
            expect(response.body.data.rounds).toBeDefined();
        });

        it('should return 404 for non-existent session', async () => {
            const response = await request(app)
                .get('/api/sessions/99999')
                .expect(404);

            expect(response.body.success).toBe(false);
        });

        it('should include player answer attempts', async () => {
            // Add player and submit answer
            const playerRes = await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({ name: 'Test Player' });

            await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({
                    playerId: playerRes.body.data.id,
                    questionId: 1,
                    isCorrect: true,
                });

            const response = await request(app)
                .get(`/api/sessions/${sessionId}`)
                .expect(200);

            const player = response.body.data.players[0];
            expect(player.answerAttempts).toBeDefined();
            expect(player.answerAttempts).toHaveLength(1);
        });
    });

    describe('PUT /api/sessions/:id/score - Adjust Score', () => {
        let sessionId;
        let playerId;

        beforeEach(async () => {
            const sessionRes = await request(app)
                .post('/api/sessions')
                .send({ gameId: 1 });
            sessionId = sessionRes.body.data.id;

            const playerRes = await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({ name: 'Test Player' });
            playerId = playerRes.body.data.id;
        });

        it('should manually adjust player score positively', async () => {
            const response = await request(app)
                .put(`/api/sessions/${sessionId}/score`)
                .send({
                    playerId: playerId,
                    adjustment: 500,
                })
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.score).toBe(500);
        });

        it('should manually adjust player score negatively', async () => {
            // First add some points
            await request(app)
                .put(`/api/sessions/${sessionId}/score`)
                .send({ playerId, adjustment: 1000 });

            // Then deduct
            const response = await request(app)
                .put(`/api/sessions/${sessionId}/score`)
                .send({
                    playerId: playerId,
                    adjustment: -300,
                })
                .expect(200);

            expect(response.body.data.score).toBe(700);
        });
    });

    describe('Session Workflow - Complete Game Flow', () => {
        it('should complete a full game flow from start to end', async () => {
            // 1. Create session
            const sessionRes = await request(app)
                .post('/api/sessions')
                .send({ gameId: 1 })
                .expect(201);
            const sessionId = sessionRes.body.data.id;

            // 2. Add players
            const player1Res = await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({ name: 'Alice' })
                .expect(201);

            const player2Res = await request(app)
                .post(`/api/sessions/${sessionId}/players`)
                .send({ name: 'Bob' })
                .expect(201);

            const player1Id = player1Res.body.data.id;
            const player2Id = player2Res.body.data.id;

            // 3. Play some questions
            // Alice answers correctly: +200
            await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({ playerId: player1Id, questionId: 1, isCorrect: true })
                .expect(200);

            // Bob answers incorrectly: -200
            await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({ playerId: player2Id, questionId: 4, isCorrect: false })
                .expect(200);

            // Alice answers incorrectly: -400
            await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({ playerId: player1Id, questionId: 2, isCorrect: false })
                .expect(200);

            // Bob answers correctly: +400
            await request(app)
                .post(`/api/sessions/${sessionId}/answer`)
                .send({ playerId: player2Id, questionId: 5, isCorrect: true })
                .expect(200);

            // 4. End game
            const endRes = await request(app)
                .put(`/api/sessions/${sessionId}/end`)
                .expect(200);

            // 5. Verify final state
            expect(endRes.body.data.status).toBe('COMPLETED');

            const players = endRes.body.data.players;
            const bob = players.find(p => p.name === 'Bob');
            const alice = players.find(p => p.name === 'Alice');

            // Bob: -200 + 400 = 200
            expect(bob.score).toBe(200);
            // Alice: 200 - 400 = -200
            expect(alice.score).toBe(-200);

            // Bob should be first (higher score)
            expect(players[0].name).toBe('Bob');
        });
    });
});
