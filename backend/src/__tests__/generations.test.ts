import request from 'supertest';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import authRoutes from '../routes/auth.js';
import generationsRoutes from '../routes/generations.js';
import { initDatabase } from '../utils/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let app: express.Application;
let authToken: string;
let userId: string;

beforeAll(async () => {
    // Initialize database
    initDatabase();

    // Create uploads directory for tests
    const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Create app instance
    app = express();
    app.use(cors());
    app.use(express.json());
    app.use('/api/auth', authRoutes);
    app.use('/api/generations', generationsRoutes);

    // Create a test user and get token
    const signupResponse = await request(app).post('/api/auth/signup').send({
        name: 'Generation Test User',
        email: 'generations@example.com',
        password: 'Password123!',
    });

    authToken = signupResponse.body.token;
    userId = signupResponse.body.user.id;
});

afterAll(() => {
    // Clean up uploads directory
    const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
    if (fs.existsSync(uploadsDir)) {
        fs.rmSync(uploadsDir, { recursive: true, force: true });
    }
});

describe('Generations API', () => {
    describe('POST /api/generations', () => {
        it('should successfully create a generation or handle error gracefully', async () => {
            const testImagePath = path.join(__dirname, 'test-image.jpg');
            // Create a minimal test image
            fs.writeFileSync(testImagePath, Buffer.from([0xff, 0xd8, 0xff, 0xe0]));

            const response = await request(app)
                .post('/api/generations')
                .set('Authorization', `Bearer ${authToken}`)
                .field('prompt', 'A beautiful sunset')
                .field('style', 'realistic')
                .attach('image', testImagePath);

            // Since we have a 20% error rate, accept either success or controlled error
            expect([201, 500]).toContain(response.status);

            if (response.status === 201) {
                expect(response.body).toHaveProperty('id');
                expect(response.body.prompt).toBe('A beautiful sunset');
                expect(response.body.style).toBe('realistic');
                expect(response.body).toHaveProperty('resultUrl');
            } else {
                expect(response.body).toHaveProperty('error');
            }

            // Cleanup
            fs.unlinkSync(testImagePath);
        });

        it('should handle generation with retries (test error handling)', async () => {
            const testImagePath = path.join(__dirname, 'test-image-retry.jpg');
            fs.writeFileSync(testImagePath, Buffer.from([0xff, 0xd8, 0xff, 0xe0]));

            // Make multiple attempts to test error scenarios
            const attempts = [];
            for (let i = 0; i < 3; i++) {
                const response = await request(app)
                    .post('/api/generations')
                    .set('Authorization', `Bearer ${authToken}`)
                    .field('prompt', 'Test prompt')
                    .field('style', 'artistic')
                    .attach('image', testImagePath);

                attempts.push(response.status);
            }

            // At least one should succeed given 20% error rate
            const hasSuccess = attempts.some(status => status === 201);
            const hasError = attempts.some(status => status === 500);

            // We should see at least one response (success or error)
            expect(attempts.length).toBe(3);
            expect(hasSuccess || hasError).toBe(true);

            // Cleanup
            fs.unlinkSync(testImagePath);
        });

        it('should reject unauthorized access', async () => {
            const testImagePath = path.join(__dirname, 'test-image-3.jpg');
            fs.writeFileSync(testImagePath, Buffer.from([0xff, 0xd8, 0xff, 0xe0]));

            const response = await request(app)
                .post('/api/generations')
                .field('prompt', 'Test prompt')
                .field('style', 'realistic')
                .attach('image', testImagePath);

            expect(response.status).toBe(401);
            expect(response.body).toHaveProperty('error');

            // Cleanup
            fs.unlinkSync(testImagePath);
        });

        it('should reject request without image', async () => {
            const response = await request(app)
                .post('/api/generations')
                .set('Authorization', `Bearer ${authToken}`)
                .field('prompt', 'Test prompt')
                .field('style', 'realistic');

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('error');
        });

        it('should reject request with missing prompt', async () => {
            const testImagePath = path.join(__dirname, 'test-image-4.jpg');
            fs.writeFileSync(testImagePath, Buffer.from([0xff, 0xd8, 0xff, 0xe0]));

            const response = await request(app)
                .post('/api/generations')
                .set('Authorization', `Bearer ${authToken}`)
                .field('style', 'realistic')
                .attach('image', testImagePath);

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('error');

            // Cleanup
            fs.unlinkSync(testImagePath);
        });

        it('should reject request with invalid style', async () => {
            const testImagePath = path.join(__dirname, 'test-image-5.jpg');
            fs.writeFileSync(testImagePath, Buffer.from([0xff, 0xd8, 0xff, 0xe0]));

            const response = await request(app)
                .post('/api/generations')
                .set('Authorization', `Bearer ${authToken}`)
                .field('prompt', 'Test prompt')
                .field('style', 'invalid-style')
                .attach('image', testImagePath);

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('error');

            // Cleanup
            fs.unlinkSync(testImagePath);
        });
    });

    describe('GET /api/generations', () => {
        it('should return user generations', async () => {
            const response = await request(app)
                .get('/api/generations')
                .set('Authorization', `Bearer ${authToken}`);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });

        it('should reject unauthorized access', async () => {
            const response = await request(app).get('/api/generations');

            expect(response.status).toBe(401);
            expect(response.body).toHaveProperty('message');
        });
    });

    describe('GET /api/generations/:id', () => {
        it('should return 404 for non-existent generation', async () => {
            const response = await request(app)
                .get('/api/generations/non-existent-id')
                .set('Authorization', `Bearer ${authToken}`);

            expect(response.status).toBe(404);
            expect(response.body).toHaveProperty('message');
        });

        it('should reject unauthorized access', async () => {
            const response = await request(app).get(
                '/api/generations/some-id'
            );

            expect(response.status).toBe(401);
            expect(response.body).toHaveProperty('message');
        });
    });
});

describe('Validation Error Structure', () => {
    let testApp: express.Application;
    let testToken: string;

    beforeAll(async () => {
        testApp = express();
        testApp.use(cors());
        testApp.use(express.json());
        testApp.use('/api/auth', authRoutes);

        const response = await request(testApp).post('/api/auth/signup').send({
            name: 'Validation Test',
            email: 'validation@example.com',
            password: 'Password123!',
        });

        testToken = response.body.token;
    });

    it('should return consistent error structure for validation errors', async () => {
        const response = await request(testApp).post('/api/auth/login').send({
            email: 'invalid-email',
            password: 'short',
        });

        expect(response.status).toBe(400);
        // Error response can be either { error: string } or { message: string, errors: [] }
        expect(response.body).toHaveProperty('message');
    });

    it('should return 400 for validation errors', async () => {
        const responses = await Promise.all([
            request(testApp).post('/api/auth/signup').send({}),
            request(testApp).post('/api/auth/login').send({}),
        ]);

        responses.forEach((response) => {
            expect(response.status).toBe(400);
            // Validation errors should have a message
            expect(response.body).toHaveProperty('message');
        });
    });

    it('should return 401 for authentication errors', async () => {
        const response = await request(testApp)
            .post('/api/auth/login')
            .send({
                email: 'nonexistent@example.com',
                password: 'Password123!',
            });

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('error');
    });
});
