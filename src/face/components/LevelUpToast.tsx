import React, { useEffect, useState } from 'react';
import './LevelUpToast.css';

interface LevelUpToastProps {
    skill: string;
    oldLevel: number;
    newLevel: number;
    onComplete: () => void;
}

export const LevelUpToast: React.FC<LevelUpToastProps> = ({ skill, oldLevel, newLevel, onComplete }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(true);
        const timer = setTimeout(() => {
            setIsVisible(false);
            setTimeout(onComplete, 500); // Wait for fade out
        }, 5000);
        return () => clearTimeout(timer);
    }, [onComplete]);

    return (
        <div className={`level-up-toast ${isVisible ? 'visible' : ''}`}>
            <div className="level-up-toast__content">
                <div className="fireworks">
                    <div className="firework"></div>
                    <div className="firework"></div>
                    <div className="firework"></div>
                </div>
                <h2 className="congrats">Congratulations!</h2>
                <div className="skill-announcement">
                    You have just advanced a <span className="skill-name">{skill}</span> level.
                </div>
                <div className="level-reached">
                    {oldLevel} → <span className="level-number">{newLevel}</span>
                </div>
                <button className="click-to-continue" onClick={onComplete}>
                    Click here to continue
                </button>
            </div>
        </div>
    );
};
