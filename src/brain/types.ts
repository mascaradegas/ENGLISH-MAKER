export type GameStatus = 'IDLE' | 'LOADING' | 'PLAYING' | 'COMPLETED' | 'ERROR';

export interface GameConfig {
    id: string;
    title: string;
    questions: Question[];
    templateId: string;
    category?: string;
    settings?: Record<string, unknown>;
}

export interface Question {
    id: string;
    text: string;
    options?: string[];
    correctAnswer?: string | number;
    [key: string]: unknown;
}

export interface GameState {
    status: GameStatus;
    currentQuestionIndex: number;
    score: number;
    answers: AnswerRecord[];
    startTime?: number;
    endTime?: number;
}

export interface AnswerRecord {
    questionId: string;
    answer: unknown;
    isCorrect: boolean;
    timeTaken?: number;
}

export interface TemplateProps {
    question: Question;
    onAnswer: (answer: AnswerRecord) => void;
    gameConfig: GameConfig;
    currentQuestionIndex: number;
    totalQuestions: number;
}

export type TemplateComponent = React.ComponentType<TemplateProps>;
