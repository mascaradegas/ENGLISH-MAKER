import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from '../routes/authRoutes.js';
import gameRoutes from '../routes/gameRoutes.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { initDb } from '../db/connection.js';

// Create a test app instance
export const createTestApp = () => {
    const app = express();

    // Ensure DB is initialized
    initDb();

    app.use(helmet());
    app.use(cors());
    app.use(express.json());

    app.use('/api/auth', authRoutes);
    app.use('/api/games', gameRoutes);

    app.use(errorHandler);

    return app;
};
