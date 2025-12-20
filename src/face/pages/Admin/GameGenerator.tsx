import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '@memory/useUserStore';
import './GameGenerator.css';

interface QuestionDraft {
    id: string;
    text: string;
    options: string[];
    correctAnswer: string | number;
}

export const GameGenerator = () => {
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('vocabulary');
    const [templateId, setTemplateId] = useState('multiple-choice');
    const [questions, setQuestions] = useState<QuestionDraft[]>([
        { id: 'q1', text: '', options: ['', '', '', ''], correctAnswer: 0 }
    ]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const { accessToken } = useUserStore();
    const navigate = useNavigate();

    const handleCategoryChange = (newCategory: string) => {
        setCategory(newCategory);
        const categoryToTemplate: Record<string, string> = {
            vocabulary: 'multiple-choice',
            grammar: 'sentence-gap',
            spelling: 'word-jumble',
            accuracy: 'flash-match',
            reading: 'multiple-choice'
        };
        if (categoryToTemplate[newCategory]) {
            setTemplateId(categoryToTemplate[newCategory]);
            // Reset questions to match new template structure
            resetQuestionsForTemplate(categoryToTemplate[newCategory]);
        }
    };

    const resetQuestionsForTemplate = (tid: string) => {
        const defaultQuestion = tid === 'word-jumble'
            ? { id: 'q1', text: '', options: [], correctAnswer: '' }
            : { id: 'q1', text: '', options: ['', '', '', ''], correctAnswer: tid === 'multiple-choice' ? 0 : '' };
        setQuestions([defaultQuestion]);
    };

    const handleAddQuestion = () => {
        const newId = `q${questions.length + 1}`;
        const newQ = templateId === 'word-jumble'
            ? { id: newId, text: '', options: [], correctAnswer: '' }
            : { id: newId, text: '', options: ['', '', '', ''], correctAnswer: templateId === 'multiple-choice' ? 0 : '' };
        setQuestions([...questions, newQ]);
    };

    const handleQuestionChange = (index: number, field: string, value: any) => {
        const updated = [...questions];
        updated[index] = { ...updated[index], [field]: value };
        setQuestions(updated);
    };

    const handleOptionChange = (qIndex: number, oIndex: number, value: string) => {
        const updated = [...questions];
        updated[qIndex].options[oIndex] = value;
        setQuestions(updated);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        try {
            // Validation
            if (templateId === 'sentence-gap' && questions.some(q => !q.text.includes('___'))) {
                throw new Error('Sentence Gap questions must contain "___"');
            }

            const response = await fetch('http://localhost:3001/api/games', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`
                },
                body: JSON.stringify({ title, templateId, category, questions })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to create game');

            navigate('/dashboard');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderQuestionFields = (q: QuestionDraft, qIndex: number) => {
        switch (templateId) {
            case 'word-jumble':
                return (
                    <>
                        <div className="generator-field">
                            <label>Hint (Meaning/Synonym)</label>
                            <input
                                type="text"
                                value={q.text}
                                onChange={(e) => handleQuestionChange(qIndex, 'text', e.target.value)}
                                placeholder="e.g., A large fruit..."
                                required
                            />
                        </div>
                        <div className="generator-field">
                            <label>Target Word (Correct Spelling)</label>
                            <input
                                type="text"
                                value={q.correctAnswer}
                                onChange={(e) => handleQuestionChange(qIndex, 'correctAnswer', e.target.value)}
                                placeholder="e.g., PINEAPPLE"
                                required
                            />
                        </div>
                    </>
                );
            case 'sentence-gap':
                return (
                    <>
                        <div className="generator-field">
                            <label>Sentence (Use ___ for the gap)</label>
                            <input
                                type="text"
                                value={q.text}
                                onChange={(e) => handleQuestionChange(qIndex, 'text', e.target.value)}
                                placeholder="e.g., I ___ to the store yesterday."
                                required
                            />
                        </div>
                        <div className="generator-options-grid">
                            <div className="generator-field">
                                <label>Correct Answer</label>
                                <input
                                    type="text"
                                    value={q.correctAnswer}
                                    onChange={(e) => handleQuestionChange(qIndex, 'correctAnswer', e.target.value)}
                                    placeholder="Correct word"
                                    required
                                />
                            </div>
                            {q.options.slice(0, 3).map((opt, oIndex) => (
                                <div key={oIndex} className="generator-field">
                                    <label>Distractor {oIndex + 1}</label>
                                    <input
                                        type="text"
                                        value={opt}
                                        onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                                        placeholder="Wrong word"
                                        required
                                    />
                                </div>
                            ))}
                        </div>
                        <p className="field-hint">Note: All options (correct + distractors) will be shuffled for the player.</p>
                    </>
                );
            case 'flash-match':
                return (
                    <>
                        <div className="generator-field">
                            <label>Word to Flash</label>
                            <input
                                type="text"
                                value={q.correctAnswer}
                                onChange={(e) => handleQuestionChange(qIndex, 'correctAnswer', e.target.value)}
                                placeholder="Target word"
                                required
                            />
                        </div>
                        <div className="generator-options-grid">
                            {q.options.map((opt, oIndex) => (
                                <div key={oIndex} className="generator-field">
                                    <label>Option {oIndex + 1}</label>
                                    <input
                                        type="text"
                                        value={opt}
                                        onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                                        placeholder={`Choice ${oIndex + 1}`}
                                        required
                                    />
                                </div>
                            ))}
                        </div>
                    </>
                );
            default: // multiple-choice
                return (
                    <>
                        <div className="generator-field">
                            <label>Question Text</label>
                            <input
                                type="text"
                                value={q.text}
                                onChange={(e) => handleQuestionChange(qIndex, 'text', e.target.value)}
                                placeholder="The question..."
                                required
                            />
                        </div>
                        <div className="generator-options-grid">
                            {q.options.map((opt, oIndex) => (
                                <div key={oIndex} className="generator-field">
                                    <label>Option {oIndex + 1} {q.correctAnswer === oIndex && '✅'}</label>
                                    <div className="option-input-group">
                                        <input
                                            type="text"
                                            value={opt}
                                            onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                                            required
                                        />
                                        <input
                                            type="radio"
                                            name={`correct-${q.id}`}
                                            checked={q.correctAnswer === oIndex}
                                            onChange={() => handleQuestionChange(qIndex, 'correctAnswer', oIndex)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                );
        }
    };

    return (
        <div className="game-generator">
            <header className="game-generator__header">
                <div className="game-generator__header-content">
                    <h1>Mission Control</h1>
                    <p>Forge new challenges for the WordQuest community</p>
                </div>
                <div className="game-generator__header-actions">
                    <button
                        form="generator-form"
                        type="submit"
                        className="face-btn face-btn--primary"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Deploying...' : 'Broadcast Mission'}
                    </button>
                </div>
            </header>

            <form id="generator-form" className="game-generator__form" onSubmit={handleSubmit}>
                {error && <div className="game-generator__error">{error}</div>}

                <div className="generator-layout">
                    <aside className="generator-aside">
                        <section className="generator-section">
                            <div className="generator-header">
                                <span className="step-badge">01</span>
                                <h3>Mission Intel</h3>
                            </div>

                            <div className="generator-field">
                                <label>Codename (Title)</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g., Project X-Grammar"
                                    required
                                />
                            </div>

                            <div className="generator-field">
                                <label>Skill Domain</label>
                                <select
                                    value={category}
                                    onChange={(e) => handleCategoryChange(e.target.value)}
                                    required
                                >
                                    <option value="vocabulary">Vocabulary</option>
                                    <option value="grammar">Grammar</option>
                                    <option value="reading">Reading</option>
                                    <option value="spelling">Spelling</option>
                                    <option value="accuracy">Accuracy</option>
                                </select>
                            </div>

                            <div className="generator-field">
                                <label>Combat Mechanic</label>
                                <select
                                    value={templateId}
                                    onChange={(e) => {
                                        setTemplateId(e.target.value);
                                        resetQuestionsForTemplate(e.target.value);
                                    }}
                                    required
                                >
                                    <option value="multiple-choice">Multiple Choice Quiz</option>
                                    <option value="word-jumble">Word Jumble (Spelling)</option>
                                    <option value="sentence-gap">Sentence Gap (Grammar)</option>
                                    <option value="flash-match">Flash Match (Accuracy)</option>
                                </select>
                            </div>
                        </section>

                        <div className="generator-status-panel">
                            <div className="status-item">
                                <span className="status-label">Modules:</span>
                                <span className="status-value">{questions.length} Active</span>
                            </div>
                            <div className="status-item">
                                <span className="status-label">Integrity:</span>
                                <span className="status-value">{questions.every(q => q.text || q.correctAnswer) ? 'Stable' : 'Incomplete'}</span>
                            </div>
                        </div>
                    </aside>

                    <main className="generator-main">
                        <div className="generator-header">
                            <span className="step-badge">02</span>
                            <h3>Data Sequence</h3>
                            <p>Adaptive interface active: {templateId.replace('-', ' ')}</p>
                        </div>

                        <div className="generator-questions-list">
                            {questions.map((q, qIndex) => (
                                <div key={q.id} className="generator-question-card">
                                    <div className="question-card-header">
                                        <div className="question-number">MODULE_{String(qIndex + 1).padStart(2, '0')}</div>
                                        {questions.length > 1 && (
                                            <button
                                                type="button"
                                                className="delete-module-btn"
                                                onClick={() => setQuestions(questions.filter((_, i) => i !== qIndex))}
                                                title="Decommission Module"
                                            >
                                                &times;
                                            </button>
                                        )}
                                    </div>
                                    <div className="question-card-body">
                                        {renderQuestionFields(q, qIndex)}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button type="button" onClick={handleAddQuestion} className="add-module-btn">
                            <span className="plus">+</span> Initialize New Module
                        </button>
                    </main>
                </div>
            </form>
        </div>
    );
};
