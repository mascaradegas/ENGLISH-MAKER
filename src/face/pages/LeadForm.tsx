import { useState } from 'react';
import { Link } from 'react-router-dom';
import './AuthPages.css';

export const LeadForm = () => {
    const [step, setStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        phone: '',
        current_english_level: '',
        learning_goals: '',
        availability: '',
        preferred_contact: 'email',
        source: 'organic'
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await fetch('http://localhost:3001/api/leads', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Submission failed');

            setIsSubmitted(true);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const nextStep = () => {
        if (step === 1 && (!formData.full_name || !formData.email)) {
            setError('Please fill in all required fields');
            return;
        }
        setError('');
        setStep(step + 1);
    };

    const prevStep = () => {
        setError('');
        setStep(step - 1);
    };

    if (isSubmitted) {
        return (
            <div className="auth-page">
                <div className="auth-card">
                    <div style={{ textAlign: 'center' }}>
                        <h2 className="auth-card__title">Thank You!</h2>
                        <p className="auth-card__subtitle">
                            We've received your information and will contact you soon.
                        </p>
                        <p style={{ marginTop: '1.5rem', color: '#666' }}>
                            Check your email at <strong>{formData.email}</strong> for next steps.
                        </p>
                        <Link to="/" className="face-btn face-btn--primary" style={{ marginTop: '2rem', display: 'inline-block' }}>
                            Return to Home
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-page">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h2 className="auth-card__title">Start Your English Journey</h2>
                <p className="auth-card__subtitle">
                    Step {step} of 3 - {step === 1 ? 'Contact Information' : step === 2 ? 'Learning Profile' : 'Preferences'}
                </p>

                {error && <div className="auth-card__error">{error}</div>}

                {/* Step 1: Contact Information */}
                {step === 1 && (
                    <>
                        <div className="auth-card__field">
                            <label>Full Name *</label>
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                required
                                placeholder="Enter your full name"
                            />
                        </div>

                        <div className="auth-card__field">
                            <label>Email *</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="your.email@example.com"
                            />
                        </div>

                        <div className="auth-card__field">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+1 (555) 123-4567"
                            />
                        </div>

                        <button type="button" onClick={nextStep} className="face-btn face-btn--primary">
                            Next Step
                        </button>
                    </>
                )}

                {/* Step 2: Learning Profile */}
                {step === 2 && (
                    <>
                        <div className="auth-card__field">
                            <label>Current English Level</label>
                            <select
                                name="current_english_level"
                                value={formData.current_english_level}
                                onChange={handleChange}
                            >
                                <option value="">Select your level</option>
                                <option value="beginner">Beginner</option>
                                <option value="elementary">Elementary</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="upper-intermediate">Upper Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </select>
                        </div>

                        <div className="auth-card__field">
                            <label>Learning Goals</label>
                            <textarea
                                name="learning_goals"
                                value={formData.learning_goals}
                                onChange={handleChange}
                                placeholder="What do you want to achieve? (e.g., business English, travel, exams)"
                                rows={4}
                                style={{ resize: 'vertical' }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                            <button type="button" onClick={prevStep} className="face-btn" style={{ flex: 1 }}>
                                Previous
                            </button>
                            <button type="button" onClick={nextStep} className="face-btn face-btn--primary" style={{ flex: 1 }}>
                                Next Step
                            </button>
                        </div>
                    </>
                )}

                {/* Step 3: Preferences */}
                {step === 3 && (
                    <>
                        <div className="auth-card__field">
                            <label>Availability</label>
                            <input
                                type="text"
                                name="availability"
                                value={formData.availability}
                                onChange={handleChange}
                                placeholder="e.g., Weekday evenings, Saturday mornings"
                            />
                        </div>

                        <div className="auth-card__field">
                            <label>Preferred Contact Method</label>
                            <select
                                name="preferred_contact"
                                value={formData.preferred_contact}
                                onChange={handleChange}
                            >
                                <option value="email">Email</option>
                                <option value="phone">Phone Call</option>
                                <option value="whatsapp">WhatsApp</option>
                            </select>
                        </div>

                        <div className="auth-card__field">
                            <label>How did you hear about us?</label>
                            <select
                                name="source"
                                value={formData.source}
                                onChange={handleChange}
                            >
                                <option value="organic">Google Search</option>
                                <option value="social">Social Media</option>
                                <option value="referral">Friend Referral</option>
                                <option value="ad">Advertisement</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                            <button type="button" onClick={prevStep} className="face-btn" style={{ flex: 1 }}>
                                Previous
                            </button>
                            <button type="submit" className="face-btn face-btn--primary" style={{ flex: 1 }} disabled={isLoading}>
                                {isLoading ? 'Submitting...' : 'Submit'}
                            </button>
                        </div>
                    </>
                )}

                <p className="auth-card__footer">
                    Already have an account? <Link to="/login">Sign In</Link>
                </p>
            </form>
        </div>
    );
};
