import { Router } from 'express';
import db from '../db/connection.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// POST /api/results - Save game result
router.post('/', (req, res) => {
    const { userId, gameId, score, totalQuestions, xpGained, accuracy } = req.body;

    if (!userId || !gameId) {
        return res.status(400).json({ error: 'Missing userId or gameId' });
    }

    try {
        // Check if user has already completed this mission
        const user = db.prepare('SELECT completed_missions_json FROM users WHERE id = ?').get(userId) as any;
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const completedMissions = JSON.parse(user.completed_missions_json || '[]');
        if (completedMissions.includes(gameId)) {
            return res.status(403).json({
                error: 'Mission already completed',
                message: 'You cannot replay completed missions for XP'
            });
        }

        const resultId = uuidv4();

        // Fetch game to get category and tier
        const game = db.prepare('SELECT category, tier FROM games WHERE id = ?').get(gameId) as any;
        const category = game?.category || 'general';

        // Insert result record
        db.prepare(`
            INSERT INTO game_results (id, user_id, game_id, score, total_questions, xp_gained, accuracy)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(resultId, userId, gameId, score, totalQuestions, xpGained, accuracy);

        // Calculate XP Gained based on Tier (RuneScape Logic)
        const tier = Number(game?.tier || 0);
        const multiplier = 1 + (tier * 0.5);
        const finalXpGained = Math.floor((xpGained || 0) * multiplier) || 0;

        // Fetch current user data (reuse from earlier check)
        const userFull = db.prepare('SELECT skills_json, completed_missions_json, xp, level FROM users WHERE id = ?').get(userId) as any;
        const skills = JSON.parse(userFull.skills_json || '{}');

        // Update skills XP
        skills[category] = (skills[category] || 0) + finalXpGained;

        // Add to completed missions (already verified it's not completed)
        completedMissions.push(gameId);

        const currentXp = Number(userFull.xp) || 0;
        const newTotalXp = currentXp + finalXpGained;

        // Simplified OSRS Level Formula for backend
        const calculateLevel = (xp: number) => {
            let level = 1;
            while (level < 99) {
                const req = Math.floor((Math.pow(level + 1, 3) + Math.pow(level + 1, 2) * 50 + (level + 1) * 100) / 4);
                if (req > xp) break;
                level++;
            }
            return level;
        };
        const newLevel = calculateLevel(newTotalXp);

        // Update user
        db.prepare(`
            UPDATE users 
            SET xp = ?, 
                level = ?,
                skills_json = ?,
                completed_missions_json = ?
            WHERE id = ?
        `).run(newTotalXp, newLevel, JSON.stringify(skills), JSON.stringify(completedMissions), userId);

        res.status(201).json({
            id: resultId,
            message: 'Result saved successfully',
            completedMissions,
            level: newLevel,
            xp: newTotalXp
        });
    } catch (error) {
        console.error('Save result error:', error);
        res.status(500).json({ error: 'Failed to save game result' });
    }
});

export default router;
