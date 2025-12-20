import { useState, useEffect, useCallback } from 'react';
import { GameConfig, GameState, AnswerRecord } from './types';
import { templateRegistry } from './TemplateRegistry';
import { eventBus, GameEvent } from './EventBus';
import { GameCompletion } from '@/components/game/GameCompletion';
import './GameEngine.css';

interface XPToast {
    id: number;
    x: number;
    y: number;
    amount: number;
}

interface GameEngineProps {
    config: GameConfig;
    onComplete?: (state: GameState) => void;
    onError?: (error: Error) => void;
}

export const GameEngine = ({ config, onComplete, onError }: GameEngineProps) => {
    const [gameState, setGameState] = useState<GameState>({
        status: 'IDLE',
        currentQuestionIndex: 0,
        score: 0,
        answers: [],
    });

    const [xpToasts, setXpToasts] = useState<XPToast[]>([]);
    const [isFlickering, setIsFlickering] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!config) {
            setError('No configuration provided');
            setGameState(prev => ({ ...prev, status: 'ERROR' }));
            return;
        }

        if (!config.questions || config.questions.length === 0) {
            setError('No questions in configuration');
            setGameState(prev => ({ ...prev, status: 'ERROR' }));
            return;
        }

        const initialState: GameState = {
            status: 'PLAYING',
            currentQuestionIndex: 0,
            score: 0,
            answers: [],
            startTime: Date.now(),
        };
        setGameState(initialState);
        eventBus.emit(GameEvent.GAME_START, { config, state: initialState });
    }, [config]);

    const handleAnswer = useCallback((answer: AnswerRecord) => {
        if (answer.isCorrect) {
            const id = Date.now();
            setXpToasts(prev => [...prev, { id, x: window.innerWidth / 2, y: window.innerHeight / 2, amount: 10 }]);
            setTimeout(() => setXpToasts(prev => prev.filter(t => t.id !== id)), 1000);
        } else {
            setIsFlickering(true);
            setTimeout(() => setIsFlickering(false), 300);
        }

        setGameState(prev => {
            const nextIndex = prev.currentQuestionIndex + 1;
            const isComplete = nextIndex >= config.questions.length;

            const newAnswers = [...prev.answers, answer];
            const newScore = prev.score + (answer.isCorrect ? 1 : 0);

            eventBus.emit(GameEvent.QUESTION_ANSWERED, { answer, questionIndex: prev.currentQuestionIndex });

            if (isComplete) {
                const finalState: GameState = {
                    ...prev,
                    answers: newAnswers,
                    score: newScore,
                    currentQuestionIndex: nextIndex,
                    status: 'COMPLETED',
                    endTime: Date.now(),
                };
                eventBus.emit(GameEvent.GAME_COMPLETE, { state: finalState, config });
                setTimeout(() => onComplete?.(finalState), 0);
                return finalState;
            }

            return {
                ...prev,
                answers: newAnswers,
                score: newScore,
                currentQuestionIndex: nextIndex,
            };
        });
    }, [config, onComplete]);

    const resetGame = useCallback(() => {
        setGameState(prev => ({
            ...prev,
            status: 'PLAYING',
            currentQuestionIndex: 0,
            score: 0,
            answers: [],
            startTime: Date.now(),
        }));
    }, []);

    if (gameState.status === 'ERROR' || error) {
        const errorObj = new Error(error || 'Unknown error');
        eventBus.emit(GameEvent.GAME_ERROR, { error: errorObj });
        onError?.(errorObj);
        return (
            <div className="game-mission-arena">
                <div style={{ padding: 'var(--space-md)', color: 'var(--color-error)' }}>
                    <p>Error: {error || 'Unknown error'}</p>
                </div>
            </div>
        );
    }

    if (gameState.status === 'LOADING' || gameState.status === 'IDLE') {
        return (
            <div className="game-mission-arena">
                <div style={{ padding: 'var(--space-md)', color: 'var(--color-text-muted)' }}>
                    <p>Loading session...</p>
                </div>
            </div>
        );
    }

    if (gameState.status === 'COMPLETED') {
        return (
            <div className="game-mission-arena game-mission-arena--completed">
                <GameCompletion
                    score={gameState.score}
                    totalQuestions={config.questions.length}
                    onRestart={resetGame}
                />
            </div>
        );
    }

    const Template = templateRegistry.get(config.templateId);
    const currentQuestion = config.questions[gameState.currentQuestionIndex];
    if (!Template) return <div>Template not found.</div>;

    const progress = (gameState.currentQuestionIndex / config.questions.length) * 100;

    return (
        <div className={`game-mission-arena game-mission-arena--${config.category} ${isFlickering ? 'arena-flicker' : ''}`}>
            {xpToasts.map(toast => (
                <div key={toast.id} className="xp-toast" style={{ left: toast.x, top: toast.y }}>
                    +{toast.amount} XP
                </div>
            ))}

            <header className="game-hud">
                <div className="game-hud__left">
                    <div className="game-hud__item">
                        <span className="game-hud__label">Mission Progress</span>
                        <div className="game-hud__xp-bar">
                            <div className="game-hud__xp-fill" style={{ width: `${progress}%` }} />
                        </div>
                    </div>
                </div>
                <div className="game-hud__right">
                    <div className="game-hud__item">
                        <span className="game-hud__label">Yield</span>
                        <span className="game-hud__value">{gameState.score * 10} XP</span>
                    </div>
                    <div className="game-hud__item">
                        <span className="game-hud__label">Integrity</span>
                        <span className="game-hud__value">
                            {gameState.answers.length > 0
                                ? ((gameState.score / gameState.answers.length) * 100).toFixed(0)
                                : '100'}%
                        </span>
                    </div>
                </div>
            </header>

            <main className="game-mission-content">
                <div className="game-question-wrapper" key={gameState.currentQuestionIndex}>
                    <Template
                        question={currentQuestion}
                        onAnswer={handleAnswer}
                        gameConfig={config}
                        currentQuestionIndex={gameState.currentQuestionIndex}
                        totalQuestions={config.questions.length}
                    />
                </div>
            </main>
        </div>
    );
};
