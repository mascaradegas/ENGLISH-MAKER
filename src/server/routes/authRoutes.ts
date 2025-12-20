import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/connection.js';
import { signToken } from '../utils/auth.js';

const router = Router();

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    try {
        // Check if user exists
        const existingUser = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
        if (existingUser) {
            return res.status(400).json({ error: 'Username or email already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const userId = uuidv4();

        db.prepare(`
      INSERT INTO users (id, username, email, password_hash)
      VALUES (?, ?, ?, ?)
    `).run(userId, username, email || null, passwordHash);

        const token = signToken(userId);
        res.status(201).json({
            token,
            user: {
                id: userId,
                username,
                email,
                level: 1,
                xp: 0,
                isAdmin: false,
                skills: {},
                currentStreak: 0,
                longestStreak: 0,
                totalTimeSpent: 0,
                perfectGamesCount: 0
            }
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ error: 'Server error during signup' });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    try {
        const userRow = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;
        if (!userRow) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, userRow.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = signToken(userRow.id);
        const userData = {
            id: userRow.id,
            username: userRow.username,
            email: userRow.email,
            level: userRow.level,
            xp: userRow.xp,
            isAdmin: !!userRow.is_admin,
            skills: JSON.parse(userRow.skills_json || '{}'),
            currentStreak: userRow.current_streak || 0,
            longestStreak: userRow.longest_streak || 0,
            totalTimeSpent: userRow.total_time_spent || 0,
            perfectGamesCount: userRow.perfect_games_count || 0,
            lastPlayedAt: userRow.last_played_at
        };
        res.json({
            token,
            user: userData
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error during login' });
    }
});

export default router;
