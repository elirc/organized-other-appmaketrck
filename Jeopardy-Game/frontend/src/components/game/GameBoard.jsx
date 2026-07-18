import './GameBoard.css';

/**
 * Game Board Component
 * Main Jeopardy game grid
 */
function GameBoard({ categories, answeredQuestions, onQuestionSelect }) {
    const pointValues = [200, 400, 600, 800, 1000];

    const isQuestionAnswered = (questionId) => {
        return answeredQuestions.has(questionId);
    };

    const getQuestionByValue = (category, value) => {
        return category.questions?.find(q => q.pointValue === value);
    };

    return (
        <div className="game-board" data-testid="game-board">
            {/* Category Headers */}
            <div className="board-row board-header">
                {categories.map((category, index) => (
                    <div
                        key={category.id}
                        className="board-cell category-cell"
                        data-testid={`category-header-${index}`}
                    >
                        <span className="category-name">{category.name}</span>
                    </div>
                ))}
            </div>

            {/* Question Grid */}
            {pointValues.map((value, rowIndex) => (
                <div key={value} className="board-row" data-testid={`board-row-${value}`}>
                    {categories.map((category, colIndex) => {
                        const question = getQuestionByValue(category, value);
                        const isAnswered = question && isQuestionAnswered(question.id);

                        const handleSelect = () => {
                            if (question && !isAnswered) {
                                onQuestionSelect(question);
                            }
                        };

                        const handleKeyDown = (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleSelect();
                            }
                        };

                        return (
                            <div
                                key={`${category.id}-${value}`}
                                className={`board-cell question-cell ${isAnswered ? 'answered' : ''}`}
                                onClick={handleSelect}
                                onKeyDown={handleKeyDown}
                                tabIndex={question && !isAnswered ? 0 : -1}
                                role="button"
                                aria-label={question && !isAnswered ? `${category.name} for $${value}` : `${category.name} $${value} - answered`}
                                aria-disabled={isAnswered}
                                data-testid={`clue-cell-${colIndex}-${rowIndex}`}
                                data-answered={isAnswered ? 'true' : 'false'}
                                data-question-id={question?.id}
                            >
                                {question && !isAnswered && (
                                    <span className="point-value">${value}</span>
                                )}
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}

export default GameBoard;
