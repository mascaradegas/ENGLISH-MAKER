import { useState, useEffect, useMemo } from 'react';
import { TemplateProps } from '../../types';
import './WordJumbleTemplate.css';

export const WordJumbleTemplate = ({
    question,
    onAnswer,
    currentQuestionIndex,
    totalQuestions
}: TemplateProps) => {
    // The target word is the correctAnswer from the question
    const targetWord = (question.correctAnswer as string).toUpperCase();

    // Scramble logic
    const scrambledLetters = useMemo(() => {
        return targetWord.split('').sort(() => Math.random() - 0.5);
    }, [targetWord]);

    const [userInput, setUserInput] = useState<string[]>([]);
    const [availableLetters, setAvailableLetters] = useState<string[]>([]);
    const [isWrong, setIsWrong] = useState(false);

    useEffect(() => {
        setAvailableLetters(scrambledLetters);
        setUserInput([]);
        setIsWrong(false);
    }, [scrambledLetters, question.id]);

    const handleLetterClick = (letter: string, index: number) => {
        if (isWrong) return;

        // Add to user input
        const newUserInput = [...userInput, letter];
        setUserInput(newUserInput);

        // Remove from available
        const newAvailable = [...availableLetters];
        newAvailable.splice(index, 1);
        setAvailableLetters(newAvailable);

        // Check if finished
        if (newUserInput.length === targetWord.length) {
            const finalWord = newUserInput.join('');
            if (finalWord === targetWord) {
                // Correct!
                onAnswer({
                    questionId: question.id,
                    answer: finalWord,
                    isCorrect: true,
                    timeTaken: 0 // Will be handled by engine
                });
            } else {
                // Wrong
                setIsWrong(true);
                setTimeout(() => {
                    // Reset
                    setUserInput([]);
                    setAvailableLetters(scrambledLetters);
                    setIsWrong(false);
                }, 1000);
            }
        }
    };

    const handleUndo = () => {
        if (userInput.length === 0 || isWrong) return;
        const lastLetter = userInput[userInput.length - 1];
        setUserInput(userInput.slice(0, -1));
        setAvailableLetters([...availableLetters, lastLetter]);
    };

    return (
        <div className="word-jumble">
            <div className="word-jumble__progress">
                Mission Progress: {currentQuestionIndex + 1} / {totalQuestions}
            </div>

            <div className="word-jumble__content">
                <p className="word-jumble__hint">{question.text}</p>

                <div className={`word-jumble__slots ${isWrong ? 'word-jumble__slots--error' : ''}`}>
                    {targetWord.split('').map((_, i) => (
                        <div key={i} className="word-jumble__slot">
                            {userInput[i] || ''}
                        </div>
                    ))}
                </div>

                <div className="word-jumble__available">
                    {availableLetters.map((letter, i) => (
                        <button
                            key={`${letter}-${i}`}
                            className="word-jumble__letter"
                            onClick={() => handleLetterClick(letter, i)}
                        >
                            {letter}
                        </button>
                    ))}
                </div>

                <button
                    className="face-btn face-btn--ghost"
                    onClick={handleUndo}
                    disabled={userInput.length === 0 || isWrong}
                >
                    Undo Last
                </button>
            </div>
        </div>
    );
};
