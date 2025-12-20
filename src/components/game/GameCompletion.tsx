import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { useUserStore } from '@memory/useUserStore';
import './GameCompletion.css';

interface GameCompletionProps {
    score: number;
    totalQuestions: number;
    onRestart?: () => void;
}

export const GameCompletion = ({ score, totalQuestions, onRestart }: GameCompletionProps) => {
    const { profile } = useUserStore();
    const percentage = Math.round((score / totalQuestions) * 100);

    const getRankInfo = (xp: number) => {
        if (xp >= 10000) return { current: 'Grandmaster', next: 'MAX', target: 10000 };
        if (xp >= 5000) return { current: 'Expert', next: 'Grandmaster', target: 10000 };
        if (xp >= 2500) return { current: 'Professional', next: 'Expert', target: 5000 };
        if (xp >= 1000) return { current: 'Apprentice', next: 'Professional', target: 2500 };
        return { current: 'Novice', next: 'Apprentice', target: 1000 };
    };

    const rank = getRankInfo(profile?.xp || 0);
    const rankProgress = Math.min(((profile?.xp || 0) / rank.target) * 100, 100);

    const getEmoji = () => {
        if (percentage === 100) return '🏆';
        if (percentage >= 70) return '🎉';
        if (percentage >= 50) return '👍';
        return '💪';
    };

    const getMessage = () => {
        if (percentage === 100) return 'Mission Perfect!';
        if (percentage >= 70) return 'Operation Success!';
        if (percentage >= 50) return 'Objectives Met!';
        return 'Mission Compromised!';
    };

    return (
        <div className="game-completion">
            <Card className="game-completion__card">
                <div className="game-completion__content">
                    <div className="game-completion__emoji">{getEmoji()}</div>
                    <h2 className="game-completion__title">{getMessage()}</h2>

                    <div className="game-completion__stats">
                        <div className="game-completion__stat">
                            <span className="label">SCORE</span>
                            <span className="value">{score}/{totalQuestions}</span>
                        </div>
                        <div className="game-completion__stat">
                            <span className="label">YIELD</span>
                            <span className="value">+{score * 10} XP</span>
                        </div>
                    </div>

                    <div className="game-completion__rank-progress">
                        <div className="rank-header">
                            <span className="rank-name">{rank.current}</span>
                            <span className="rank-next">NEXT: {rank.next}</span>
                        </div>
                        <div className="rank-bar">
                            <div className="rank-fill" style={{ width: `${rankProgress}%` }} />
                        </div>
                        <span className="xp-label">{(profile?.xp || 0).toLocaleString()} / {rank.target.toLocaleString()} XP</span>
                    </div>

                    {onRestart && (
                        <div className="game-completion__actions">
                            <Button
                                variant="primary"
                                size="lg"
                                onClick={onRestart}
                                className="game-completion__button"
                            >
                                Initiate Next Mission
                            </Button>
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};
