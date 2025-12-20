import request from 'supertest';
import { describe, it, expect, beforeAll } from 'vitest';
import { createTestApp } from './testApp';

const app = createTestApp();

describe('Auth API', () => {
    const testUser = {
        username: `testuser_${Date.now()}`,
        email: `test_${Date.now()}@example.com`,
        password: 'password123',
    };

    beforeAll(() => {
        // Optional: clear users if needed, but we use randomized usernames
    });

    it('successfully signs up a new user', async () => {
        const res = await request(app)
            .post('/api/auth/signup')
            .send(testUser);

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('token');
        expect(res.body.user.username).toBe(testUser.username);
    });

    it('fails to signup with the same username', async () => {
        const res = await request(app)
            .post('/api/auth/signup')
            .send(testUser);

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/already exists/i);
    });

    it('successfully logs in an existing user', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                username: testUser.username,
                password: testUser.password,
            });

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('token');
        expect(res.body.user.username).toBe(testUser.username);
    });

    it('fails login with wrong password', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                username: testUser.username,
                password: 'wrongpassword',
            });

        expect(res.status).toBe(401);
        expect(res.body.error).toMatch(/invalid credentials/i);
    });
});
