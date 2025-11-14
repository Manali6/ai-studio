import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { validateRequest } from '../middleware/validator.js';
import { signupSchema, loginSchema } from '../validators/schemas.js';

const router = Router();
const authController = new AuthController();

// Signup with validation
router.post('/signup', validateRequest(signupSchema), (req, res) => authController.signup(req, res));

// Login with validation
router.post('/login', validateRequest(loginSchema), (req, res) => authController.login(req, res));

export default router;
