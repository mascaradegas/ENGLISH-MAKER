import React from 'react';
import './OSRSSkillTab.css';

interface OSRSSkillTabProps {
    skills: Record<string, number>;
    studyTime: number; // in milliseconds
}

/**
 * Simplified OSRS Level Formula
 */
const getLevelFromXp = (xp: number): number => {
    if (xp <= 0) return 1;
    let level = 1;
    while (level < 99) {
        const req = Math.floor((Math.pow(level + 1, 3) + Math.pow(level + 1, 2) * 50 + (level + 1) * 100) / 4);
        if (req > xp) break;
        level++;
    }
    return level;
};

export const OSRSSkillTab: React.FC<OSRSSkillTabProps> = ({ skills, studyTime }) => {
    const definedSkills = [
        { id: 'vocabulary', label: 'Vocabulary', icon: '🎯' },
        { id: 'grammar', label: 'Grammar', icon: '🧩' },
        { id: 'spelling', label: 'Spelling', icon: '📝' },
        { id: 'accuracy', label: 'Accuracy', icon: '⚡' },
        { id: 'reading', label: 'Reading', icon: '📖' },
        { id: 'pronunciation', label: 'Pronunciation', icon: '🗣️' },
        { id: 'listening', label: 'Listening', icon: '👂' },
        { id: 'overall', label: 'Overall', icon: '🏆' },
        { id: 'studyTime', label: 'Study Time', icon: '⏳' }
    ];

    const getSkillDisplay = (id: string) => {
        if (id === 'overall') {
            const totalXp = Object.values(skills).reduce((a, b) => a + b, 0);
            return { current: getLevelFromXp(totalXp), max: 99 };
        }
        if (id === 'studyTime') {
            const hours = Math.floor(studyTime / 3600000);
            return { current: hours, max: 'HR' };
        }
        return { current: getLevelFromXp(skills[id] || 0), max: 99 };
    };

    const getTotalLevel = () => {
        return definedSkills
            .filter(s => s.id !== 'overall' && s.id !== 'studyTime')
            .reduce((acc, s) => acc + getLevelFromXp(skills[s.id] || 0), 0);
    };

    return (
        <div className="osrs-skill-tab">
            <div className="osrs-skill-tab__grid">
                {definedSkills.map(skill => {
                    const display = getSkillDisplay(skill.id);
                    return (
                        <div key={skill.id} className="osrs-skill-card">
                            <div className="osrs-skill-card__icon">{skill.icon}</div>
                            <div className="osrs-skill-card__levels">
                                <span className="current">{display.current}</span>
                                <span className="separator">/</span>
                                <span className="max">{display.max}</span>
                            </div>
                            <div className="osrs-skill-card__name">{skill.label}</div>
                        </div>
                    );
                })}
            </div>
            <div className="osrs-skill-tab__footer">
                Total Level: {getTotalLevel()}
            </div>
        </div>
    );
};
