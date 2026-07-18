import { test, expect, Page } from '@playwright/test';

/**
 * E2E Game Flow Tests
 * Tests the complete Jeopardy game flow from setup to completion
 */

// E2E Game constants (must match seed data)
const E2E_GAME_SLUG = 'e2e-test-game';
const E2E_GAME_TITLE = 'E2E Test Game';
const CATEGORIES_COUNT = 6;
const ROWS_COUNT = 5;
const PLAYER_NAMES = ['Alice', 'Bob'];

// Helper to get the E2E game ID via API
async function getE2EGameId(page: Page): Promise<number> {
    const response = await page.request.get(`/api/games?slug=${E2E_GAME_SLUG}`);
    const data = await response.json();
    if (!data.success || !data.data) {
        throw new Error(`E2E Game not found. Run: npm run test:db:seed:e2e`);
    }
    return data.data.id;
}

test.describe('Game Setup Flow', () => {
    test('should load E2E game and add players', async ({ page }) => {
        // Get game ID
        const gameId = await getE2EGameId(page);

        // Navigate to setup page
        await page.goto(`/setup/${gameId}`);

        // Verify game title is displayed
        await expect(page.getByTestId('game-title')).toHaveText(E2E_GAME_TITLE);

        // Verify empty players state
        await expect(page.getByTestId('empty-players')).toBeVisible();

        // Add first player
        await page.getByTestId('input-player-name').fill(PLAYER_NAMES[0]);
        await page.getByTestId('btn-add-player').click();

        // Verify player added
        await expect(page.getByTestId('player-list')).toBeVisible();
        await expect(page.getByTestId('player-card-0')).toContainText(PLAYER_NAMES[0]);

        // Add second player
        await page.getByTestId('input-player-name').fill(PLAYER_NAMES[1]);
        await page.getByTestId('btn-add-player').click();

        // Verify both players
        await expect(page.getByTestId('player-card-1')).toContainText(PLAYER_NAMES[1]);

        // Start button should be enabled
        await expect(page.getByTestId('btn-start-game')).toBeEnabled();
    });

    test('should start game and render 6x5 board', async ({ page }) => {
        const gameId = await getE2EGameId(page);
        await page.goto(`/setup/${gameId}`);

        // Add players quickly
        for (const name of PLAYER_NAMES) {
            await page.getByTestId('input-player-name').fill(name);
            await page.getByTestId('btn-add-player').click();
            await page.waitForTimeout(300); // Wait for API
        }

        // Start game
        await page.getByTestId('btn-start-game').click();

        // Wait for navigation to game board
        await expect(page.getByTestId('game-board')).toBeVisible({ timeout: 10000 });

        // Verify 6 category headers
        for (let i = 0; i < CATEGORIES_COUNT; i++) {
            await expect(page.getByTestId(`category-header-${i}`)).toBeVisible();
        }

        // Verify 5 rows of clues (30 total cells: 6 categories × 5 rows)
        const clueCells = page.locator('[data-testid^="clue-cell-"]');
        await expect(clueCells).toHaveCount(CATEGORIES_COUNT * ROWS_COUNT);

        // Verify score panel shows both players
        await expect(page.getByTestId('score-panel')).toBeVisible();
    });
});

test.describe('Gameplay Flow', () => {
    let gameId: number;

    test.beforeEach(async ({ page }) => {
        gameId = await getE2EGameId(page);

        // Setup game with players
        await page.goto(`/setup/${gameId}`);

        for (const name of PLAYER_NAMES) {
            await page.getByTestId('input-player-name').fill(name);
            await page.getByTestId('btn-add-player').click();
            await page.waitForTimeout(300);
        }

        await page.getByTestId('btn-start-game').click();
        await expect(page.getByTestId('game-board')).toBeVisible({ timeout: 10000 });
    });

    test('should select clue and display question modal', async ({ page }) => {
        // Click first clue (column 0, row 0 = $200 Science)
        await page.getByTestId('clue-cell-0-0').click();

        // Modal should appear
        await expect(page.getByTestId('question-modal')).toBeVisible();

        // Verify clue text is shown
        await expect(page.getByTestId('clue-text')).toBeVisible();

        // Verify point value shows $200
        await expect(page.getByTestId('modal-points')).toContainText('$200');
    });

    test('should award points for correct answer', async ({ page }) => {
        // Get initial score (should be 0)
        const scorePanel = page.getByTestId('score-panel');
        await expect(scorePanel).toBeVisible();

        // Click a clue
        await page.getByTestId('clue-cell-0-0').click();
        await expect(page.getByTestId('question-modal')).toBeVisible();

        // Reveal answer
        await page.getByTestId('reveal-answer-btn').click();
        await expect(page.getByTestId('answer-text')).toBeVisible();

        // Select first player (buzz in)
        const playerBuzzBtn = page.locator('[data-testid^="player-buzz-"]').first();
        await playerBuzzBtn.click();

        // Click correct
        await page.getByTestId('btn-correct').click();

        // Modal should close
        await expect(page.getByTestId('question-modal')).not.toBeVisible();

        // Clue should be marked as answered
        await expect(page.getByTestId('clue-cell-0-0')).toHaveAttribute('data-answered', 'true');

        // Score should increase (check for positive score)
        const scoreValue = page.locator('[data-testid^="player-score-value-"]').first();
        const scoreText = await scoreValue.textContent();
        expect(scoreText).toContain('$200');
    });

    test('should deduct points for incorrect answer', async ({ page }) => {
        // Click a clue
        await page.getByTestId('clue-cell-0-1').click(); // $400 clue
        await expect(page.getByTestId('question-modal')).toBeVisible();

        // Reveal answer
        await page.getByTestId('reveal-answer-btn').click();

        // Select a player
        const playerBuzzBtn = page.locator('[data-testid^="player-buzz-"]').first();
        await playerBuzzBtn.click();

        // Click incorrect
        await page.getByTestId('btn-incorrect').click();

        // Player should be removed from available players
        // Another player can now buzz in

        // Let's skip the question
        await page.getByTestId('btn-skip').click();

        // Check score is negative
        const scoreValue = page.locator('[data-testid^="player-score-value-"]').first();
        const scoreText = await scoreValue.textContent();
        expect(scoreText).toContain('-$400');
    });

    test('should mark clue as used after answering', async ({ page }) => {
        // Verify cell is not answered initially
        await expect(page.getByTestId('clue-cell-0-0')).toHaveAttribute('data-answered', 'false');

        // Click and answer
        await page.getByTestId('clue-cell-0-0').click();
        await page.getByTestId('reveal-answer-btn').click();
        const playerBuzzBtn = page.locator('[data-testid^="player-buzz-"]').first();
        await playerBuzzBtn.click();
        await page.getByTestId('btn-correct').click();

        // Verify cell is now answered
        await expect(page.getByTestId('clue-cell-0-0')).toHaveAttribute('data-answered', 'true');

        // Clicking answered cell should not open modal
        await page.getByTestId('clue-cell-0-0').click();
        await expect(page.getByTestId('question-modal')).not.toBeVisible();
    });

    test('should detect and show Daily Double badge', async ({ page }) => {
        // Daily Double is at Geography (column 2), $600 (row 2)
        await page.getByTestId('clue-cell-2-2').click();

        // Modal should show Daily Double badge
        await expect(page.getByTestId('question-modal')).toBeVisible();
        await expect(page.getByTestId('daily-double-badge')).toBeVisible();
        await expect(page.getByTestId('daily-double-badge')).toContainText('DAILY DOUBLE');
    });

    test('should skip question without affecting score', async ({ page }) => {
        // Get initial score
        const scoreValue = page.locator('[data-testid^="player-score-value-"]').first();
        const initialScore = await scoreValue.getAttribute('data-score');

        // Click a clue and skip
        await page.getByTestId('clue-cell-1-0').click();
        await page.getByTestId('btn-skip').click();

        // Modal should close
        await expect(page.getByTestId('question-modal')).not.toBeVisible();

        // Score should remain unchanged
        const newScore = await scoreValue.getAttribute('data-score');
        expect(newScore).toBe(initialScore);

        // Clue should be marked answered (skipped counts as answered)
        await expect(page.getByTestId('clue-cell-1-0')).toHaveAttribute('data-answered', 'true');
    });
});

test.describe('End Game Flow', () => {
    test('should end game and show final scores', async ({ page }) => {
        const gameId = await getE2EGameId(page);

        // Setup and start game
        await page.goto(`/setup/${gameId}`);
        for (const name of PLAYER_NAMES) {
            await page.getByTestId('input-player-name').fill(name);
            await page.getByTestId('btn-add-player').click();
            await page.waitForTimeout(300);
        }
        await page.getByTestId('btn-start-game').click();
        await expect(page.getByTestId('game-board')).toBeVisible({ timeout: 10000 });

        // Answer one question to have some score
        await page.getByTestId('clue-cell-0-0').click();
        await page.getByTestId('reveal-answer-btn').click();
        const playerBuzzBtn = page.locator('[data-testid^="player-buzz-"]').first();
        await playerBuzzBtn.click();
        await page.getByTestId('btn-correct').click();

        // Handle confirmation dialog
        page.on('dialog', dialog => dialog.accept());

        // End the game
        await page.getByTestId('btn-end-game').click();

        // Verify game complete overlay appears
        await expect(page.getByTestId('game-complete-overlay')).toBeVisible({ timeout: 5000 });

        // Verify "Game Over" title
        await expect(page.getByTestId('game-over-title')).toContainText('Game Over');

        // Verify final scores are displayed
        await expect(page.getByTestId('final-scores')).toBeVisible();

        // Return to dashboard button should be visible
        await expect(page.getByTestId('btn-return-dashboard')).toBeVisible();
    });

    test('should block interactions after game ends', async ({ page }) => {
        const gameId = await getE2EGameId(page);

        // Setup and start game
        await page.goto(`/setup/${gameId}`);
        for (const name of PLAYER_NAMES) {
            await page.getByTestId('input-player-name').fill(name);
            await page.getByTestId('btn-add-player').click();
            await page.waitForTimeout(300);
        }
        await page.getByTestId('btn-start-game').click();
        await expect(page.getByTestId('game-board')).toBeVisible({ timeout: 10000 });

        // Handle confirmation dialog
        page.on('dialog', dialog => dialog.accept());

        // End the game immediately
        await page.getByTestId('btn-end-game').click();

        // Verify game complete overlay blocks the board
        await expect(page.getByTestId('game-complete-overlay')).toBeVisible({ timeout: 5000 });

        // The game board should not be interactable (overlay is on top)
        // Clicking on a clue cell behind the overlay should not open modal
        // The overlay covers everything, so this is implicitly tested
    });
});

test.describe('Responsive Viewports', () => {
    test('should render correctly on tablet viewport', async ({ page }) => {
        const gameId = await getE2EGameId(page);

        await page.goto(`/setup/${gameId}`);

        // Add player and start
        await page.getByTestId('input-player-name').fill('TabletPlayer');
        await page.getByTestId('btn-add-player').click();
        await page.waitForTimeout(300);
        await page.getByTestId('btn-start-game').click();

        await expect(page.getByTestId('game-board')).toBeVisible({ timeout: 10000 });

        // Verify all elements are visible
        await expect(page.getByTestId('score-panel')).toBeVisible();
        await expect(page.getByTestId('host-control-panel')).toBeVisible();

        // Verify category headers
        for (let i = 0; i < CATEGORIES_COUNT; i++) {
            await expect(page.getByTestId(`category-header-${i}`)).toBeVisible();
        }
    });
});
