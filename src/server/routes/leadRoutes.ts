import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/connection.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = Router();

// POST /api/leads - Public endpoint for lead form submission
router.post('/', async (req, res) => {
    const {
        full_name,
        email,
        phone,
        current_english_level,
        learning_goals,
        availability,
        preferred_contact,
        source
    } = req.body;

    if (!full_name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
    }

    try {
        // Check if lead with this email already exists
        const existing = db.prepare('SELECT id FROM leads WHERE email = ?').get(email);
        if (existing) {
            return res.status(400).json({ error: 'A lead with this email already exists' });
        }

        const leadId = uuidv4();
        const now = new Date().toISOString();

        db.prepare(`
            INSERT INTO leads (
                id, full_name, email, phone, current_english_level,
                learning_goals, availability, preferred_contact, source,
                status, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)
        `).run(
            leadId,
            full_name,
            email,
            phone || null,
            current_english_level || null,
            learning_goals || null,
            availability || null,
            preferred_contact || 'email',
            source || 'organic',
            now,
            now
        );

        res.status(201).json({
            message: 'Thank you for your interest! We will contact you soon.',
            lead: {
                id: leadId,
                full_name,
                email,
                status: 'new'
            }
        });
    } catch (error) {
        console.error('Lead creation error:', error);
        res.status(500).json({ error: 'Server error while creating lead' });
    }
});

// GET /api/leads - Get all leads (Admin/Teacher only)
router.get('/', protect, adminOnly, async (req, res) => {
    try {
        const { status, assigned_to } = req.query;

        let query = 'SELECT * FROM leads WHERE 1=1';
        const params: any[] = [];

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        if (assigned_to) {
            query += ' AND assigned_to = ?';
            params.push(assigned_to);
        }

        query += ' ORDER BY created_at DESC';

        const leads = db.prepare(query).all(...params);

        res.json({ leads });
    } catch (error) {
        console.error('Fetch leads error:', error);
        res.status(500).json({ error: 'Server error while fetching leads' });
    }
});

// GET /api/leads/:id - Get single lead (Admin/Teacher only)
router.get('/:id', protect, adminOnly, async (req, res) => {
    try {
        const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);

        if (!lead) {
            return res.status(404).json({ error: 'Lead not found' });
        }

        res.json({ lead });
    } catch (error) {
        console.error('Fetch lead error:', error);
        res.status(500).json({ error: 'Server error while fetching lead' });
    }
});

// PATCH /api/leads/:id - Update lead status/notes (Admin/Teacher only)
router.patch('/:id', protect, adminOnly, async (req, res) => {
    const { status, notes, assigned_to } = req.body;
    const { id } = req.params;

    try {
        const lead = db.prepare('SELECT id FROM leads WHERE id = ?').get(id);
        if (!lead) {
            return res.status(404).json({ error: 'Lead not found' });
        }

        const updates: string[] = [];
        const params: any[] = [];

        if (status) {
            updates.push('status = ?');
            params.push(status);
        }

        if (notes !== undefined) {
            updates.push('notes = ?');
            params.push(notes);
        }

        if (assigned_to !== undefined) {
            updates.push('assigned_to = ?');
            params.push(assigned_to);
        }

        updates.push('updated_at = ?');
        params.push(new Date().toISOString());

        params.push(id);

        const query = `UPDATE leads SET ${updates.join(', ')} WHERE id = ?`;
        db.prepare(query).run(...params);

        const updatedLead = db.prepare('SELECT * FROM leads WHERE id = ?').get(id);
        res.json({ lead: updatedLead });
    } catch (error) {
        console.error('Update lead error:', error);
        res.status(500).json({ error: 'Server error while updating lead' });
    }
});

// DELETE /api/leads/:id - Delete lead (Admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
    try {
        const lead = db.prepare('SELECT id FROM leads WHERE id = ?').get(req.params.id);
        if (!lead) {
            return res.status(404).json({ error: 'Lead not found' });
        }

        db.prepare('DELETE FROM leads WHERE id = ?').run(req.params.id);
        res.json({ message: 'Lead deleted successfully' });
    } catch (error) {
        console.error('Delete lead error:', error);
        res.status(500).json({ error: 'Server error while deleting lead' });
    }
});

// POST /api/leads/:id/convert - Convert lead to student account (Admin only)
router.post('/:id/convert', protect, adminOnly, async (req, res) => {
    const { id } = req.params;
    const { password } = req.body;

    if (!password) {
        return res.status(400).json({ error: 'Password is required to create account' });
    }

    try {
        const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(id) as any;
        if (!lead) {
            return res.status(404).json({ error: 'Lead not found' });
        }

        // Check if user already exists with this email
        const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(lead.email);
        if (existingUser) {
            return res.status(400).json({ error: 'User with this email already exists' });
        }

        // Create username from email
        const username = lead.email.split('@')[0] + '_' + Math.floor(Math.random() * 1000);

        const bcrypt = await import('bcryptjs');
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const userId = uuidv4();

        db.prepare(`
            INSERT INTO users (id, username, email, password_hash, role, phone, onboarding_completed)
            VALUES (?, ?, ?, ?, 'student', ?, 1)
        `).run(userId, username, lead.email, passwordHash, lead.phone || null);

        // Update lead status to enrolled
        db.prepare('UPDATE leads SET status = ?, updated_at = ? WHERE id = ?')
            .run('enrolled', new Date().toISOString(), id);

        res.json({
            message: 'Lead converted to student successfully',
            user: {
                id: userId,
                username,
                email: lead.email
            }
        });
    } catch (error) {
        console.error('Convert lead error:', error);
        res.status(500).json({ error: 'Server error while converting lead' });
    }
});

// GET /api/leads/stats - Lead statistics (Admin only)
router.get('/stats/overview', protect, adminOnly, async (req, res) => {
    try {
        const totalLeads = db.prepare('SELECT COUNT(*) as count FROM leads').get() as { count: number };
        const newLeads = db.prepare('SELECT COUNT(*) as count FROM leads WHERE status = ?').get('new') as { count: number };
        const contacted = db.prepare('SELECT COUNT(*) as count FROM leads WHERE status = ?').get('contacted') as { count: number };
        const enrolled = db.prepare('SELECT COUNT(*) as count FROM leads WHERE status = ?').get('enrolled') as { count: number };
        const lost = db.prepare('SELECT COUNT(*) as count FROM leads WHERE status = ?').get('lost') as { count: number };

        res.json({
            stats: {
                total: totalLeads.count,
                new: newLeads.count,
                contacted: contacted.count,
                enrolled: enrolled.count,
                lost: lost.count,
                conversionRate: totalLeads.count > 0 ? (enrolled.count / totalLeads.count * 100).toFixed(2) : '0.00'
            }
        });
    } catch (error) {
        console.error('Fetch stats error:', error);
        res.status(500).json({ error: 'Server error while fetching stats' });
    }
});

export default router;
