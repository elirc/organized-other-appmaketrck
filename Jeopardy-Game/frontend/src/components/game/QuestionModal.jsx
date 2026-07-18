import { useState, useEffect, useRef, useCallback } from 'react';
import './QuestionModal.css';

/**
 * Question Modal Component
 * Displays the clue, shows the answer after a delay, and handles answer judging
 */
function QuestionModal({ question, players, onClose, onCorrect, onIncorrect, onSkip }) {
    const [answerRevealed, setAnswerRevealed] = useState(false);
    const [selectedPlayer, setSelectedPlayer] = useState(null);
    const [incorrectPlayers, setIncorrectPlayers] = useState([]);
    const modalRef = useRef(null);
    const previousActiveElement = useRef(null);

    const handleSkipAndClose = useCallback(() => {
        if (onSkip) {
            onSkip();
        } else {
            onClose();
        }
    }, [onSkip, onClose]);

    // Auto-reveal answer after delay
    useEffect(() => {
        const timer = setTimeout(() => {
            setAnswerRevealed(true);
        }, 3000);
        return () => clearTimeout(timer);
    }, []);

    // ESC key handler
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                handleSkipAndClose();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [handleSkipAndClose]);

    // Focus management: trap focus within modal and restore on close
    useEffect(() => {
        previousActiveElement.current = document.activeElement;

        // Focus first interactive element in modal
        const focusableElements = modalRef.current?.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements?.length > 0) {
            focusableElements[0].focus();
        }

        // Restore focus on unmount
        return () => {
            previousActiveElement.current?.focus();
        };
    }, []);

    const handleCorrect = () => {
        if (selectedPlayer) {
            onCorrect(selectedPlayer);
        }
    };

    const handleIncorrect = () => {
        if (selectedPlayer) {
            onIncorrect(selectedPlayer);
            setIncorrectPlayers([...incorrectPlayers, selectedPlayer]);
            setSelectedPlayer(null);
        }
    };

    const handleRevealEarly = () => {
        setAnswerRevealed(true);
    };

    // Focus trap: keep focus within modal
    const handleKeyDown = (e) => {
        if (e.key !== 'Tab') return;

        const focusableElements = modalRef.current?.querySelectorAll(
            'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusableElements || focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
        }
    };

    const availablePlayers = players.filter(
        (player) => !incorrectPlayers.includes(player.id)
    );

    const allPlayersExhausted = availablePlayers.length === 0;

    return (
        <div className="modal-overlay" onClick={handleSkipAndClose} data-testid="question-modal">
            <div
                ref={modalRef}
                className="question-modal animate-scaleIn"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={handleKeyDown}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-clue"
            >
                {/* Point Value Header */}
                <div className="modal-header">
                    <span className="modal-points" data-testid="modal-points">
                        ${question.pointValue}
                    </span>
                    {question.isDailyDouble && (
                        <span className="daily-double-badge" data-testid="daily-double-badge">
                            DAILY DOUBLE!
                        </span>
                    )}
                    <button
                        className="modal-close-btn"
                        onClick={handleSkipAndClose}
                        data-testid="modal-close-btn"
                    >
                        ×
                    </button>
                </div>

                {/* Clue Text */}
                <div className="clue-container">
                    <p id="modal-clue" className="clue-text" data-testid="clue-text">{question.clueText}</p>
                </div>

                {/* Answer Section */}
                {answerRevealed ? (
                    <div className="answer-container animate-fadeIn">
                        <p className="answer-label">Answer:</p>
                        <p className="answer-text" data-testid="answer-text">{question.answer}</p>
                    </div>
                ) : (
                    <div className="answer-countdown">
                        <button
                            className="btn btn-outline btn-sm"
                            onClick={handleRevealEarly}
                            data-testid="reveal-answer-btn"
                        >
                            Reveal Answer
                        </button>
                    </div>
                )}

                {/* Player Selection */}
                {!allPlayersExhausted && (
                    <div className="player-selection">
                        <p className="selection-label">Who buzzed in?</p>
                        <div className="player-buttons">
                            {availablePlayers.map((player) => (
                                <button
                                    key={player.id}
                                    className={`player-btn ${selectedPlayer === player.id ? 'selected' : ''}`}
                                    onClick={() => setSelectedPlayer(player.id)}
                                    data-testid={`player-buzz-${player.id}`}
                                >
                                    {player.name}
                                </button>
                            ))}
                        </div>
                        {incorrectPlayers.length > 0 && (
                            <p className="eliminated-notice">
                                {incorrectPlayers.length} player(s) already tried
                            </p>
                        )}
                    </div>
                )}

                {/* All Players Failed Notice */}
                {allPlayersExhausted && (
                    <div className="no-winner-notice">
                        <p>No one got it right!</p>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="modal-actions">
                    {selectedPlayer && (
                        <>
                            <button
                                className="btn btn-correct"
                                onClick={handleCorrect}
                                data-testid="btn-correct"
                            >
                                Correct
                            </button>
                            <button
                                className="btn btn-incorrect"
                                onClick={handleIncorrect}
                                data-testid="btn-incorrect"
                            >
                                Incorrect
                            </button>
                        </>
                    )}
                    <button
                        className="btn btn-gold"
                        onClick={handleSkipAndClose}
                        data-testid="btn-skip"
                    >
                        {allPlayersExhausted ? 'Continue' : 'Skip Question'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default QuestionModal;
