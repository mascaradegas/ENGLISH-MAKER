import React from 'react';
import { SkillCard } from './SkillCard';
import './SkillGrid.css';

interface SkillGridProps {
    skills: Record<string, number>;
}

const SKILL_METADATA = [
    { id: 'vocabulary', name: 'Vocabulary', icon: '📚', color: '#6366f1' },
    { id: 'grammar', name: 'Grammar', icon: '⚖️', color: '#ec4899' },
    { id: 'reading', name: 'Reading', icon: '📖', color: '#8b5cf6' },
    { id: 'spelling', name: 'Spelling', icon: '✍️', color: '#10b981' },
    { id: 'accuracy', name: 'Accuracy', icon: '🎯', color: '#f59e0b' },
    { id: 'general', name: 'Overall', icon: '✨', color: '#f8fafc' },
];

export const SkillGrid: React.FC<SkillGridProps> = ({ skills }) => {
    return (
        <div className="face-skill-grid">
            {SKILL_METADATA.map((skill) => (
                <SkillCard
                    key={skill.id}
                    name={skill.name}
                    icon={skill.icon}
                    xp={skills[skill.id] || 0}
                    color={skill.color}
                />
            ))}
        </div>
    );
};
