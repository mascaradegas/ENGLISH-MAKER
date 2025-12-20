import { Link, useNavigate } from 'react-router-dom';
import { useUserStore } from '@memory/useUserStore';
import './Navbar.css';

export const Navbar = () => {
    const { profile, isAuthenticated, isAdmin, logout } = useUserStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="face-navbar">
            <div className="face-navbar__container">
                <Link to="/" className="face-navbar__logo">
                    WordQuest
                </Link>

                <div className="face-navbar__links">
                    {isAuthenticated ? (
                        <>
                            <Link to="/dashboard" className="face-navbar__link">Dashboard</Link>
                            {isAdmin && (
                                <Link to="/admin/generator" className="face-navbar__link">Generator</Link>
                            )}
                            <div className="face-navbar__user">
                                <span className="face-navbar__username">{profile?.username}</span>
                                <span className="face-navbar__level">Lvl {profile?.level}</span>
                                <button onClick={handleLogout} className="face-btn face-btn--ghost face-btn--sm">
                                    Logout
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="face-navbar__link">Login</Link>
                            <Link to="/signup" className="face-btn face-btn--primary face-btn--sm">
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};
