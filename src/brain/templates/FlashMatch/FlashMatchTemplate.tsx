import { useState, useEffect } from 'react';
import { TemplateProps } from '../../types';
import './FlashMatchTemplate.css';

export const FlashMatchTemplate = ({
    question,
    onAnswer,
    currentQuestionIndex,
    totalQuestions
}: TemplateProps) => {
    const [phase, setPhase] = useState<'COUNTDOWN' | 'FLASH' | 'CHOICE'>('COUNTDOWN');
    const [countdown, setCountdown] = useState(3);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);

    const targetWord = (question.correctAnswer as string).toUpperCase();
    const options = question.options || [];

    useEffect(() => {
        setPhase('COUNTDOWN');
        setCountdown(3);
        setSelectedOption(null);

        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setPhase('FLASH');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [question.id]);

    useEffect(() => {
        if (phase === 'FLASH') {
            const timer = setTimeout(() => {
                setPhase('CHOICE');
            }, 600); // 600ms flash time
            return () => clearTimeout(timer);
        }
    }, [phase]);

    const handleOptionClick = (option: string) => {
        setSelectedOption(option);
        onAnswer({
            questionId: question.id,
            answer: option,
            isCorrect: option === question.correctAnswer,
        });
    };

    return (
        <div className="flash-match">
            <div className="flash-match__header">
                <span className="flash-match__progress">INSTANT RECALL {currentQuestionIndex + 1}/{totalQuestions}</span>
            </div>

            <div className="flash-match__arena">
                {phase === 'COUNTDOWN' && (
                    <div className="flash-match__countdown">
                        {countdown}
                    </div>
                )}

                {phase === 'FLASH' && (
                    <div className="flash-match__target">
                        {targetWord}
                    </div>
                )}

                {phase === 'CHOICE' && (
                    <div className="flash-match__choices">
                        <p className="flash-match__prompt">What word did you see?</p>
                        <div className="flash-match__grid">
                            {options.map((option, index) => (
                                <button
                                    key={index}
                                    className={`flash-match__option ${selectedOption === option ? 'flash-match__option--selected' : ''}`}
                                    onClick={() => handleOptionClick(option)}
                                    disabled={!!selectedOption}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
