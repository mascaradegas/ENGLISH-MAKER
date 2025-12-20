import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUserStore } from '@memory/useUserStore';
import { SkillMap } from '@face/components/SkillMap';
import './MissionSelect.css';

interface GameSummary {
    id: string;
    title: string;
    category?: string;
    template_id: string;
    isLocked?: boolean;
    isCompleted?: boolean;
}

export const MissionSelect = () => {
    const { category } = useParams<{ category: string }>();
    const [games, setGames] = useState<GameSummary[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();
    const { profile } = useUserStore();

    useEffect(() => {
        const fetchGames = async () => {
            try {
                const response = await fetch('http://localhost:3001/api/games');
                const data = await response.json();
                setGames(data);
            } catch (error) {
                console.error('Failed to fetch games:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchGames();
    }, []);

    const processedGames = useMemo(() => {
        const categoryGames = games.filter(g => g.category === category);
        const completedCount = categoryGames.filter(g => profile?.completedMissions?.includes(g.id)).length;

        return games.map(game => {
            if (game.category !== category) return game;

            const missionIndex = categoryGames.findIndex(g => g.id === game.id);
            const isCompleted = profile?.completedMissions?.includes(game.id);

            // Logic: 
            // Tier 1 (Index 0, 1, 2) is always open.
            // Tier 2 (Index 3, 4, 5) unlocks after 3 completions in this category.
            // Tier 3 (Index 6, 7, 8) unlocks after 6 completions, etc.
            const tierNeeded = Math.floor(missionIndex / 3);
            const isLocked = completedCount < (tierNeeded * 3);

            return { ...game, isLocked, isCompleted };
        });
    }, [games, category, profile?.completedMissions]);

    const handlePlay = (gameId: string) => {
        navigate(`/game/${gameId}`);
    };

    const handleBack = () => {
        navigate('/dashboard');
    };

    const capitalizedCategory = category ? category.charAt(0).toUpperCase() + category.slice(1) : '';

    return (
        <div className={`mission-select mission-select--${category}`}>
            <header className="mission-select__header">
                <button onClick={handleBack} className="face-btn face-btn--ghost">
                    ← Back to Hub
                </button>
                <div className="mission-select__title-group">
                    <span className="mission-select__subtitle">Select Mission</span>
                    <h1 className="mission-select__title">{capitalizedCategory}</h1>
                </div>
            </header>

            <main className="mission-select__content">
                {isLoading ? (
                    <div className="face-loading">Syncing with Mission Network...</div>
                ) : (
                    <div className="mission-select__map-container">
                        <SkillMap games={processedGames} onPlay={handlePlay} />
                    </div>
                )}
            </main>
        </div>
    );
};
