import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GameEngine } from '@brain/GameEngine';
import { gameLoader } from '@brain/GameLoader';
import { GameConfig } from '@brain/types';
import { useUserStore } from '@memory/useUserStore';
import { LevelUpToast } from '@face/components/LevelUpToast';
import './GameView.css';

export const GameView = () => {
    const { id } = useParams<{ id: string }>();
    const [config, setConfig] = useState<GameConfig | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [levelUp, setLevelUp] = useState<{ skill: string, old: number, new: number } | null>(null);
    const navigate = useNavigate();
    const { profile, updateXp, updateSkillXp, addCompletedMission } = useUserStore();

    useEffect(() => {
        const loadGame = async () => {
            try {
                if (!id) return;

                // Check if mission is already completed
                if (profile?.completedMissions?.includes(id)) {
                    setError('This mission has already been completed! You cannot replay it for XP.');
                    return;
                }

                const config = await gameLoader.loadFromUrl(`http://localhost:3001/api/games/${id}`);
                setConfig(config);
            } catch (err: any) {
                setError(err.message || 'Failed to load game');
            }
        };

        loadGame();
    }, [id, profile?.completedMissions]);

    const handleComplete = async (gameState: any) => {
        if (!profile || !id) return;

        const score = gameState.score;
        const totalQuestions = config?.questions.length || 0;
        const xpGained = score * 10;
        const accuracy = totalQuestions > 0 ? (score / totalQuestions) * 100 : 0;
        const category = config?.category || 'general';

        try {
            const response = await fetch('http://localhost:3001/api/results', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: profile.id,
                    gameId: id,
                    score,
                    totalQuestions,
                    xpGained,
                    accuracy
                })
            });

            const data = await response.json();

            // Check if mission was already completed
            if (response.status === 403) {
                setError(data.message || 'This mission has already been completed. Redirecting...');
                setTimeout(() => navigate('/dashboard'), 2000);
                return;
            }

            if (!response.ok) {
                throw new Error(data.error || 'Failed to save result');
            }

            // Check for level up (Overall or Skill specific)
            if (data.level > profile.level) {
                setLevelUp({ skill: 'Overall', old: profile.level, new: data.level });
            } else {
                // Check if we gained enough XP to level up the specific skill
                // For simplicity, we celebrate the overall level in the UI for now
                // but we update the store for everything
                setTimeout(() => {
                    navigate('/dashboard');
                }, 3000);
            }

            // Sync local store
            updateXp(data.xp);
            if (category) {
                updateSkillXp(category, xpGained);
            }
            addCompletedMission(id);

        } catch (err: any) {
            console.error('Failed to sync results:', err);
            setError(err.message || 'Failed to save results. Redirecting...');
            setTimeout(() => navigate('/dashboard'), 2000);
        }
    };

    const handleLevelUpComplete = () => {
        setLevelUp(null);
        navigate('/dashboard');
    };

    const handleBack = () => {
        navigate('/dashboard');
    };

    if (error) {
        return (
            <div className="face-game-view face-game-view--error">
                <div className="face-error-card">
                    <h2>Oops!</h2>
                    <p>{error}</p>
                    <button onClick={handleBack} className="face-btn face-btn--primary">
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (!config) {
        return (
            <div className="face-game-view face-game-view--loading">
                <div className="face-loading-spinner"></div>
                <p>Loading your mission...</p>
            </div>
        );
    }

    return (
        <div className="face-game-view">
            {levelUp && (
                <LevelUpToast
                    skill={levelUp.skill}
                    oldLevel={levelUp.old}
                    newLevel={levelUp.new}
                    onComplete={handleLevelUpComplete}
                />
            )}
            <header className="face-game-view__header">
                <button onClick={handleBack} className="face-btn face-btn--ghost">
                    ← Exit Game
                </button>
                <span className="face-game-view__title">{config.title}</span>
            </header>

            <main className="face-game-view__engine">
                <GameEngine config={config} onComplete={handleComplete} />
            </main>
        </div>
    );
};
