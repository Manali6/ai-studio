import { Router } from 'express';
import { GenerationController } from '../controllers/generationController.js';
import { authMiddleware } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validator.js';
import { generationSchema } from '../validators/schemas.js';

const router = Router();
const generationController = new GenerationController();

// Create generation with auth, upload, and validation
router.post(
    '/',
    authMiddleware,
    upload.single('image'),
    validateRequest(generationSchema),
    (req, res) => generationController.create(req, res)
);

// Get user's generations (last 5)
router.get('/', authMiddleware, (req, res) => generationController.list(req, res));

// Get specific generation
router.get('/:id', authMiddleware, (req, res) => generationController.getById(req, res));

export default router;
