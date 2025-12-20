import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameEngine } from '../GameEngine';
import { templateRegistry } from '../TemplateRegistry';
import { GameConfig } from '../types';

// Mock a simple template
const MockTemplate = ({ question, onAnswer }: any) => (
    <div data-testid="mock-template">
        <h1>{question.text}</h1>
        <button onClick={() => onAnswer({ questionId: question.id, answer: 'test', isCorrect: true })}>
            Answer
        </button>
    </div>
);

describe('GameEngine', () => {
    const sampleConfig: GameConfig = {
        id: 'test-game',
        title: 'Test Game',
        templateId: 'mock-template',
        questions: [
            { id: 'q1', text: 'Question 1', options: ['A', 'B'], correctAnswer: 0 },
            { id: 'q2', text: 'Question 2', options: ['C', 'D'], correctAnswer: 0 },
        ],
    };

    beforeEach(() => {
        cleanup();
        templateRegistry.register('mock-template', MockTemplate);
    });

    it('renders loading state initially then switches to playing', async () => {
        render(<GameEngine config={sampleConfig} />);

        // First it might show loading if transition is not immediate
        // but in our implementation, the useEffect sets status to PLAYING.
        expect(screen.getByText(/Question 1/i)).toBeInTheDocument();
    });

    it('renders fixed template if found', () => {
        render(<GameEngine config={sampleConfig} />);
        expect(screen.getByTestId('mock-template')).toBeInTheDocument();
    });

    it('displays error if template is not found', () => {
        const badConfig = { ...sampleConfig, templateId: 'missing-template' };
        render(<GameEngine config={badConfig as any} />);
        expect(screen.getByText(/Template "missing-template" not found/i)).toBeInTheDocument();
    });

    it('advances to next question on answer', async () => {
        render(<GameEngine config={sampleConfig} />);

        const answerButton = screen.getByText('Answer');
        answerButton.click();

        // Should now show Question 2
        expect(await screen.findByText(/Question 2/i)).toBeInTheDocument();
    });

    it('completes game after last question', async () => {
        const onComplete = vi.fn();
        render(<GameEngine config={sampleConfig} onComplete={onComplete} />);

        // Answer Q1
        screen.getByText('Answer').click();

        // Answer Q2
        const answer2 = await screen.findByText('Answer');
        answer2.click();

        expect(await screen.findByText(/Game Complete!/i)).toBeInTheDocument();
        expect(onComplete).toHaveBeenCalled();
    });
});
