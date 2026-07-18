import './ScorePanel.css';

/**
 * Score Panel Component
 * Displays all player scores
 */
function ScorePanel({ players }) {
    const sortedPlayers = [...players].sort((a, b) => a.displayOrder - b.displayOrder);

    const formatScore = (score) => {
        const prefix = score < 0 ? '-$' : '$';
        return `${prefix}${Math.abs(score).toLocaleString()}`;
    };

    return (
        <div className="score-panel" data-testid="score-panel">
            {sortedPlayers.map((player) => (
                <div
                    key={player.id}
                    className="player-score-card"
                    data-testid={`player-score-${player.id}`}
                >
                    <div className="player-name-label" data-testid={`player-name-${player.id}`}>
                        {player.name}
                    </div>
                    <div
                        className={`player-score ${player.score < 0 ? 'negative' : ''}`}
                        data-testid={`player-score-value-${player.id}`}
                        data-score={player.score}
                    >
                        {formatScore(player.score)}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default ScorePanel;
