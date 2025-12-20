import { useNavigate } from 'react-router-dom';
import { useUserStore } from '@memory/useUserStore';
import { useStatsStore } from '@memory/useStatsStore';
import { OSRSSkillTab } from '@face/components/OSRSSkillTab';
import './Dashboard.css';

export const Dashboard = () => {
    const { profile } = useUserStore();
    const { stats } = useStatsStore();
    const navigate = useNavigate();

    const skillCategories = [
        { id: 'vocabulary', label: 'Vocabulary', icon: '🎯', description: 'Master words and meanings' },
        { id: 'grammar', label: 'Grammar', icon: '🧩', description: 'Perfect your sentence structures' },
        { id: 'spelling', label: 'Spelling', icon: '📝', description: 'Decode and unscramble' },
        { id: 'accuracy', label: 'Accuracy', icon: '⚡', description: 'Precision under pressure' }
    ];

    const handleQuickplay = async () => {
        // Fetch all games, pick a random available one
        try {
            const response = await fetch('http://localhost:3001/api/games');
            const data = await response.json();
            const randomGame = data[Math.floor(Math.random() * data.length)];
            if (randomGame) navigate(`/game/${randomGame.id}`);
        } catch (err) {
            console.error('Quickplay failed:', err);
        }
    };

    const getRank = (xp: number) => {
        if (xp >= 10000) return 'Grandmaster';
        if (xp >= 5000) return 'Expert';
        if (xp >= 2500) return 'Professional';
        if (xp >= 1000) return 'Apprentice';
        return 'Novice';
    };

    const getTopSpecialty = () => {
        if (!profile?.skills) return 'Explorer';
        const skills = Object.entries(profile.skills);
        if (skills.length === 0) return 'Explorer';
        const topSkill = skills.reduce((a, b) => b[1] > a[1] ? b : a);
        return `${topSkill[0].charAt(0).toUpperCase() + topSkill[0].slice(1)} Nerd`;
    };

    const formatTime = (ms: number) => {
        const minutes = Math.floor(ms / 60000);
        if (minutes < 60) return `${minutes}m`;
        const hours = (minutes / 60).toFixed(1);
        return `${hours}h`;
    };

    return (
        <div className="face-dashboard">
            <header className="face-dashboard__header">
                <div className="face-avatar-window">
                    <div className="face-avatar-window__img">
                        {profile?.username?.[0].toUpperCase()}
                    </div>
                    <div className="face-avatar-window__level">
                        {profile?.level}
                    </div>
                </div>

                <div className="face-dashboard__welcome">
                    <h1>Welcome, {profile?.username}!</h1>
                    <p>{getRank(profile?.xp || 0)} • {getTopSpecialty()}</p>
                    <div className="face-dashboard__streak-badge">
                        🔥 {profile?.currentStreak || 0} Day Streak
                    </div>
                    <button onClick={handleQuickplay} className="face-dashboard__quickplay">
                        ⚡ Quick Training
                    </button>
                </div>

                <div className="face-dashboard__stats-grid">
                    <div className="face-stat-card">
                        <span className="face-stat-card__label">Perfect Missions</span>
                        <span className="face-stat-card__value">{profile?.perfectGamesCount || 0}</span>
                    </div>
                    <div className="face-stat-card">
                        <span className="face-stat-card__label">Time Invested</span>
                        <span className="face-stat-card__value">{formatTime(profile?.totalTimeSpent || 0)}</span>
                    </div>
                    <div className="face-stat-card">
                        <span className="face-stat-card__label">Accuracy</span>
                        <span className="face-stat-card__value">{stats.averageAccuracy.toFixed(1)}%</span>
                    </div>
                    <div className="face-stat-card">
                        <span className="face-stat-card__label">Total XP</span>
                        <span className="face-stat-card__value">{profile?.xp.toLocaleString()}</span>
                    </div>
                </div>
            </header>

            <section className="face-dashboard__content">
                <div className="face-dashboard__section">
                    <h2 className="face-section-title">Mastery Ledger</h2>
                    <OSRSSkillTab
                        skills={profile?.skills || {}}
                        studyTime={profile?.totalTimeSpent || 0}
                    />
                </div>

                {profile?.isAdmin && (
                    <div className="face-dashboard__section">
                        <h2 className="face-section-title">Mission Engineering</h2>
                        <div className="face-game-grid face-game-grid--admin">
                            <div className="face-game-card face-game-card--creator" onClick={() => navigate('/admin/generator')}>
                                <div className="face-game-card__icon">🛠️</div>
                                <div className="face-game-card__info">
                                    <h3>Open Mission Control</h3>
                                    <span className="face-game-card__badge">Authorized Personnel</span>
                                </div>
                                <button className="face-btn face-btn--ghost face-btn--full">
                                    Launch Generator
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="face-dashboard__section">
                    <h2 className="face-section-title">Mission Domains</h2>
                    <div className="face-skill-domains">
                        {skillCategories.map(skill => (
                            <div
                                key={skill.id}
                                className={`face-skill-card face-skill-card--${skill.id}`}
                                onClick={() => navigate(`/missions/${skill.id}`)}
                            >
                                <div className="face-skill-card__glow"></div>
                                <div className="face-skill-card__content">
                                    <div className="face-skill-card__icon">{skill.icon}</div>
                                    <div className="face-skill-card__info">
                                        <h3>{skill.label}</h3>
                                        <p>{skill.description}</p>
                                    </div>
                                    <div className="face-skill-card__action">
                                        Open Path →
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};
