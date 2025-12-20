import { Router } from 'express';
import db from '../db/connection.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = Router();

// GET /api/games - List all games
router.get('/', (_req, res) => {
    try {
        const games = db.prepare('SELECT id, title, category, template_id, created_at FROM games WHERE is_public = 1').all();
        res.json(games);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch games' });
    }
});

// GET /api/games/:id - Get specific game config
router.get('/:id', (req, res) => {
    try {
        const game = db.prepare('SELECT config_json FROM games WHERE id = ?').get(req.params.id) as any;
        if (!game) {
            return res.status(404).json({ error: 'Game not found' });
        }
        res.json(JSON.parse(game.config_json));
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch game config' });
    }
});

// POST /api/games - Create new game (Admin only)
router.post('/', protect, adminOnly, (req: any, res) => {
    const { title, templateId, questions } = req.body;

    if (!title || !templateId || !questions) {
        return res.status(400).json({ error: 'Missing required game fields' });
    }

    try {
        const gameId = title.toLowerCase().trim().replace(/\s+/g, '-');
        const configJson = JSON.stringify({
            id: gameId,
            title,
            templateId,
            questions
        });

        db.prepare(`
            INSERT INTO games (id, title, template_id, config_json, is_public, owner_id)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(gameId, title, templateId, configJson, 1, req.user.id);

        res.status(201).json({ id: gameId, title });
    } catch (error: any) {
        if (error.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'A game with this title already exists' });
        }
        console.error('Game creation error:', error);
        res.status(500).json({ error: 'Failed to create game' });
    }
});

export default router;
