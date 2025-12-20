import React from 'react';
import './SkillMap.css';

interface GameSummary {
    id: string;
    title: string;
    template_id: string;
    category?: string;
    isLocked?: boolean;
    isCompleted?: boolean;
}

interface SkillMapProps {
    games: GameSummary[];
    onPlay: (id: string) => void;
}

export const SkillMap: React.FC<SkillMapProps> = ({ games, onPlay }) => {
    // Group games by category
    const categories = ['vocabulary', 'grammar', 'spelling', 'accuracy', 'reading'];

    const getGamesByCategory = (cat: string) => {
        return games.filter(g => {
            if (g.category === cat) return true;

            // Fallback mapper
            const idPrefix = g.id.split('-')[0];
            const mapper: Record<string, string> = {
                'voc': 'vocabulary',
                'gra': 'grammar',
                'spe': 'spelling',
                'acc': 'accuracy'
            };
            return mapper[idPrefix] === cat;
        }).sort((a, b) => a.id.localeCompare(b.id));
    };

    return (
        <div className="skill-map">
            {categories.map(cat => {
                const catGames = getGamesByCategory(cat);
                if (catGames.length === 0) return null;

                return (
                    <div key={cat} className="skill-lane">
                        <div className="skill-lane__header">
                            <div className={`skill-lane__icon skill-lane__icon--${cat}`}>
                                {cat[0].toUpperCase()}
                            </div>
                            <h3 className="skill-lane__title">{cat}</h3>
                        </div>

                        <div className="skill-lane__nodes">
                            {catGames.map((game, index) => (
                                <div key={game.id} className="level-node-wrapper">
                                    <button
                                        className={`level-node ${game.isLocked ? 'level-node--locked' : ''} ${game.isCompleted ? 'level-node--completed' : ''}`}
                                        onClick={() => !game.isLocked && !game.isCompleted && onPlay(game.id)}
                                        disabled={game.isLocked || game.isCompleted}
                                        title={game.isLocked ? "Complete more missions to unlock" : (game.isCompleted ? "Mission completed! ✅" : game.title)}
                                    >
                                        <span className="level-node__number">
                                            {game.isLocked ? '🔒' : (game.isCompleted ? '✅' : index + 1)}
                                        </span>
                                        <div className="level-node__glow"></div>
                                    </button>
                                    <span className="level-node__label">Lvl {index + 1}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
