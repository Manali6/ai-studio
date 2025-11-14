import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { GenerationService } from '../services/generationService.js';
import { GenerationInput } from '../validators/schemas.js';

const generationService = new GenerationService();

export class GenerationController {
    async create(req: AuthRequest, res: Response) {
        try {
            const userId = req.userId!;
            const file = req.file;

            // Validation
            if (!file) {
                return res.status(400).json({ message: 'Image file is required' });
            }

            const { prompt, style } = req.body as GenerationInput;

            const result = await generationService.createGeneration({
                userId,
                file,
                prompt,
                style,
            });

            if (result.success) {
                res.status(201).json(result.data);
            } else {
                res.status(500).json({
                    message: result.error,
                    retryable: true,
                });
            }
        } catch (error) {
            console.error('Generation error:', error);
            res.status(500).json({ message: 'Failed to create generation' });
        }
    }

    async list(req: AuthRequest, res: Response) {
        try {
            const userId = req.userId!;
            const limit = Math.min(parseInt(req.query.limit as string) || 5, 5);

            const generations = generationService.getUserGenerations(userId, limit);
            res.json(generations);
        } catch (error) {
            console.error('Get generations error:', error);
            res.status(500).json({ message: 'Failed to fetch generations' });
        }
    }

    async getById(req: AuthRequest, res: Response) {
        try {
            const userId = req.userId!;
            const { id } = req.params;

            const generation = generationService.getGenerationById(id, userId);

            if (!generation) {
                return res.status(404).json({ message: 'Generation not found' });
            }

            res.json(generation);
        } catch (error) {
            console.error('Get generation error:', error);
            res.status(500).json({ message: 'Failed to fetch generation' });
        }
    }
}
