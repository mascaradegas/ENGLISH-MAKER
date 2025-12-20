import { useState } from 'react';
import { TemplateProps, AnswerRecord } from '../../types';
import './MultipleChoiceTemplate.css';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const FEEDBACK_DELAY_MS = 800;

export const MultipleChoiceTemplate = ({
    question,
    onAnswer,
    currentQuestionIndex,
    totalQuestions,
}: TemplateProps) => {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [isLocked, setIsLocked] = useState(false);
    const [showFeedback, setShowFeedback] = useState(false);

    const options = question.options || [];
    const correctAnswer = question.correctAnswer;

    const handleOptionClick = (index: number) => {
        if (isLocked) return;

        setSelectedIndex(index);
        setIsLocked(true);
        setShowFeedback(true);

        const isCorrect = correctAnswer === index || correctAnswer === options[index];

        setTimeout(() => {
            const answerRecord: AnswerRecord = {
                questionId: question.id,
                answer: options[index],
                isCorrect,
            };
            onAnswer(answerRecord);

            setSelectedIndex(null);
            setIsLocked(false);
            setShowFeedback(false);
        }, FEEDBACK_DELAY_MS);
    };

    const getOptionClass = (index: number): string => {
        const classes = ['melee-btn-gold', 'mc-template__option'];

        if (isLocked) {
            classes.push('mc-template__option--disabled');
        }

        if (selectedIndex === index) {
            classes.push('mc-template__option--selected');

            if (showFeedback) {
                const isCorrect = correctAnswer === index || correctAnswer === options[index];
                classes.push(isCorrect ? 'mc-template__option--correct' : 'mc-template__option--incorrect');
            }
        }

        if (showFeedback && selectedIndex !== index) {
            const isThisCorrect = correctAnswer === index || correctAnswer === options[index];
            if (isThisCorrect) {
                classes.push('mc-template__option--correct');
            }
        }

        return classes.join(' ');
    };

    return (
        <div className="mc-template melee-panel">
            <div className="mc-template__header">
                <p className="melee-text mc-template__progress">
                    Question {currentQuestionIndex + 1} of {totalQuestions}
                </p>
                <h2 className="melee-subtitle mc-template__question">{question.text}</h2>
            </div>

            <div className="mc-template__options">
                {options.map((option, index) => (
                    <button
                        key={index}
                        className={getOptionClass(index)}
                        onClick={() => handleOptionClick(index)}
                        disabled={isLocked}
                    >
                        <span className="mc-template__option-letter">{LETTERS[index]}</span>
                        <span>{option}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};
