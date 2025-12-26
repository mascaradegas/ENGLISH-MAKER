import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/auth.js';
import db from '../db/connection.js';

export interface AuthRequest extends Request {
    user?: any;
}

export const protect = (req: AuthRequest, res: Response, next: NextFunction) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ error: 'Not authorized, no token provided' });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
        return res.status(401).json({ error: 'Not authorized, invalid token' });
    }

    try {
        const user = db.prepare('SELECT id, username, email, level, xp, is_admin, role FROM users WHERE id = ?').get(decoded.id) as any;
        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }
        req.user = {
            ...user,
            isAdmin: !!user.is_admin,
            role: user.role || 'student'
        };
        next();
    } catch (error) {
        return res.status(500).json({ error: 'Server error during authentication' });
    }
};
