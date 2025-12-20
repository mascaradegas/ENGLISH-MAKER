import { useState, useEffect } from 'react';
import { TemplateProps } from '../../types';
import './SentenceGapTemplate.css';

export const SentenceGapTemplate = ({
    question,
    onAnswer,
    currentQuestionIndex,
    totalQuestions
}: TemplateProps) => {
    const text = question.text;
    const options = question.options || [];
    const [selectedOption, setSelectedOption] = useState<string | null>(null);

    useEffect(() => {
        setSelectedOption(null);
    }, [question.id]);

    const handleOptionClick = (option: string) => {
        setSelectedOption(option);
        onAnswer({
            questionId: question.id,
            answer: option,
            isCorrect: option === question.correctAnswer,
        });
    };

    // Replace the gap placeholder (e.g. "___") with a styled span
    const parts = text.split('___');

    return (
        <div className="sentence-gap">
            <div className="sentence-gap__header">
                <span className="sentence-gap__progress">MISSION {currentQuestionIndex + 1}/{totalQuestions}</span>
            </div>

            <div className="sentence-gap__card">
                <div className="sentence-gap__sentence">
                    {parts[0]}
                    <span className={`sentence-gap__blank ${selectedOption ? 'sentence-gap__blank--filled' : ''}`}>
                        {selectedOption || '___'}
                    </span>
                    {parts[1]}
                </div>

                <div className="sentence-gap__options">
                    {options.map((option, index) => (
                        <button
                            key={index}
                            className={`sentence-gap__option ${selectedOption === option ? 'sentence-gap__option--selected' : ''}`}
                            onClick={() => handleOptionClick(option)}
                            disabled={!!selectedOption}
                        >
                            {option}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
