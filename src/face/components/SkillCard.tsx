import React from 'react';
import './SkillCard.css';

interface SkillCardProps {
    name: string;
    icon: string;
    xp: number;
    color?: string;
}

/**
 * Calculates level based on XP.
 * Formula: Level = floor(sqrt(XP / 100)) + 1
 * Level 1: 0 XP
 * Level 2: 100 XP
 * Level 3: 400 XP
 * Level 4: 900 XP
 */
export const calculateLevel = (xp: number) => {
    return Math.floor(Math.sqrt(xp / 100)) + 1;
};

export const getXpForLevel = (level: number) => {
    if (level <= 1) return 0;
    return Math.pow(level - 1, 2) * 100;
};

export const SkillCard: React.FC<SkillCardProps> = ({ name, icon, xp, color }) => {
    const level = calculateLevel(xp);
    const currentLevelXp = getXpForLevel(level);
    const nextLevelXp = getXpForLevel(level + 1);
    const progress = Math.min(100, Math.max(0, ((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100));

    return (
        <div className="face-skill-card" style={{ '--skill-color': color } as any}>
            <div className="face-skill-card__header">
                <span className="face-skill-card__icon">{icon}</span>
                <div className="face-skill-card__info">
                    <span className="face-skill-card__name">{name}</span>
                    <span className="face-skill-card__level">Lvl {level}</span>
                </div>
            </div>
            <div className="face-skill-card__progress">
                <div
                    className="face-skill-card__progress-bar"
                    style={{ width: `${progress}%` }}
                />
            </div>
            <div className="face-skill-card__xp">
                {xp.toLocaleString()} XP
            </div>
        </div>
    );
};
