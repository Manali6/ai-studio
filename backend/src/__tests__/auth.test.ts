import request from 'supertest';
import express from 'express';
import cors from 'cors';
import authRoutes from '../routes/auth.js';
import { initDatabase } from '../utils/database.js';

let app: express.Application;

beforeAll(() => {
    // Initialize database
    initDatabase();

    // Create app instance
    app = express();
    app.use(cors());
    app.use(express.json());
    app.use('/api/auth', authRoutes);
});

describe('Auth API', () => {
    describe('POST /api/auth/signup', () => {
        it('should successfully create a new user', async () => {
            const response = await request(app)
                .post('/api/auth/signup')
                .send({
                    name: 'Test User',
                    email: 'test@example.com',
                    password: 'Password123!',
                });

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('token');
            expect(response.body).toHaveProperty('user');
            expect(response.body.user).toHaveProperty('id');
            expect(response.body.user.email).toBe('test@example.com');
            expect(response.body.user.name).toBe('Test User');
            expect(response.body.user).not.toHaveProperty('password');
        });

        it('should reject signup with missing fields', async () => {
            const response = await request(app)
                .post('/api/auth/signup')
                .send({
                    email: 'incomplete@example.com',
                });

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('error');
        });

        it('should reject signup with invalid email', async () => {
            const response = await request(app)
                .post('/api/auth/signup')
                .send({
                    name: 'Test User',
                    email: 'invalid-email',
                    password: 'Password123!',
                });

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('error');
        });

        it('should reject signup with weak password', async () => {
            const response = await request(app)
                .post('/api/auth/signup')
                .send({
                    name: 'Test User',
                    email: 'weak@example.com',
                    password: '123',
                });

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('error');
        });

        it('should reject duplicate email', async () => {
            // First signup
            await request(app).post('/api/auth/signup').send({
                name: 'User One',
                email: 'duplicate@example.com',
                password: 'Password123!',
            });

            // Attempt duplicate
            const response = await request(app)
                .post('/api/auth/signup')
                .send({
                    name: 'User Two',
                    email: 'duplicate@example.com',
                    password: 'Password123!',
                });

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toContain('already exists');
        });
    });

    describe('POST /api/auth/login', () => {
        beforeAll(async () => {
            // Create a test user
            await request(app).post('/api/auth/signup').send({
                name: 'Login Test User',
                email: 'login@example.com',
                password: 'Password123!',
            });
        });

        it('should successfully log in with valid credentials', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@example.com',
                    password: 'Password123!',
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('token');
            expect(response.body).toHaveProperty('user');
            expect(response.body.user.email).toBe('login@example.com');
        });

        it('should reject login with wrong password', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@example.com',
                    password: 'WrongPassword123!',
                });

            expect(response.status).toBe(401);
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toContain('Invalid');
        });

        it('should reject login with non-existent email', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'nonexistent@example.com',
                    password: 'Password123!',
                });

            expect(response.status).toBe(401);
            expect(response.body).toHaveProperty('error');
        });

        it('should reject login with missing fields', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@example.com',
                });

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('error');
        });

        it('should reject login with invalid email format', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'invalid-email',
                    password: 'Password123!',
                });

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('error');
        });
    });
});
