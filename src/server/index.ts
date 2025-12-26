import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { initDb } from './db/connection.js';
import gameRoutes from './routes/gameRoutes.js';
import resultRoutes from './routes/resultRoutes.js';
import authRoutes from './routes/authRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import db from './db/connection.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Database
initDb();

// Seed initial data if games table is empty
const gamesCount = db.prepare('SELECT COUNT(*) as count FROM games').get() as { count: number };
if (gamesCount.count === 0) {
    console.log('Seeding initial game data...');
    const sampleConfig = {
        id: 'intro-to-english',
        title: 'Intro to English',
        templateId: 'multiple-choice',
        category: 'vocabulary',
        questions: [
            {
                id: 'q1',
                text: 'What is the capital of England?',
                options: ['Paris', 'London', 'Berlin', 'Madrid'],
                correctAnswer: 1
            },
            {
                id: 'q2',
                text: 'Which of these is a greeting?',
                options: ['Goodbye', 'Hello', 'Water', 'Car'],
                correctAnswer: 1
            }
        ]
    };

    db.prepare(`
    INSERT INTO games (id, title, template_id, config_json, is_public)
    VALUES (?, ?, ?, ?, ?)
  `).run('intro-to-english', 'Intro to English', 'multiple-choice', JSON.stringify(sampleConfig), 1);
}

// Seed admin user if missing
const adminUser = db.prepare('SELECT id, is_admin FROM users WHERE username = ?').get('admin') as any;
if (!adminUser) {
    console.log('Seeding initial admin user...');
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync('password123', salt);
    db.prepare(`
    INSERT INTO users (id, username, password_hash, level, xp, is_admin)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(uuidv4(), 'admin', hash, 5, 2500, 1);
} else if (adminUser.is_admin !== 1) {
    console.log('Ensuring admin user has admin privileges...');
    db.prepare('UPDATE users SET is_admin = 1 WHERE username = ?').run('admin');
}

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(morgan('dev'));

// Serve uploaded files statically
app.use('/uploads', express.static(path.resolve(__dirname, '../../public/uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/assignments', assignmentRoutes);

// Root route
app.get('/', (_req, res) => {
    res.json({ message: 'WordQuest API is running' });
});

// Error Handling
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
