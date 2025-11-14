import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { db, User } from '../utils/database.js';
import { generateToken } from '../middleware/auth.js';
import { SignupInput, LoginInput } from '../validators/schemas.js';

export class AuthController {
    async signup(req: Request<{}, {}, SignupInput>, res: Response) {
        try {
            const { name, email, password } = req.body;

            // Check if user exists
            const existingUser = db
                .prepare('SELECT id FROM users WHERE email = ?')
                .get(email) as User | undefined;

            if (existingUser) {
                return res.status(400).json({ message: 'Email already registered' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Create user
            const userId = uuidv4();
            const stmt = db.prepare(`
        INSERT INTO users (id, name, email, password)
        VALUES (?, ?, ?, ?)
      `);

            stmt.run(userId, name, email, hashedPassword);

            // Generate token
            const token = generateToken(userId);

            res.status(201).json({
                token,
                user: {
                    id: userId,
                    name,
                    email,
                },
            });
        } catch (error) {
            console.error('Signup error:', error);
            res.status(500).json({ message: 'Failed to create account' });
        }
    }

    async login(req: Request<{}, {}, LoginInput>, res: Response) {
        try {
            const { email, password } = req.body;

            // Find user
            const user = db
                .prepare('SELECT * FROM users WHERE email = ?')
                .get(email) as User | undefined;

            if (!user) {
                return res.status(401).json({ message: 'Invalid email or password' });
            }

            // Check password
            const validPassword = await bcrypt.compare(password, user.password);

            if (!validPassword) {
                return res.status(401).json({ message: 'Invalid email or password' });
            }

            // Generate token
            const token = generateToken(user.id);

            res.json({
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                },
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ message: 'Failed to login' });
        }
    }
}
