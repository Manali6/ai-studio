import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { db, Generation } from '../utils/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface CreateGenerationParams {
    userId: string;
    file: Express.Multer.File;
    prompt: string;
    style: string;
}

interface GenerationResult {
    success: boolean;
    data?: any;
    error?: string;
}

export class GenerationService {
    // Simulate AI generation with random errors (20% failure rate)
    private simulateGeneration(originalPath: string): {
        success: boolean;
        error?: string;
        resultPath?: string;
    } {
        // 20% chance of failure
        const shouldFail = Math.random() < 0.2;

        if (shouldFail) {
            return {
                success: false,
                error: 'Model overloaded. Please try again in a moment.',
            };
        }

        // In a real app, this would call an AI API
        // For now, we'll just copy the original image as the "result"
        const resultFilename = `result-${uuidv4()}${path.extname(originalPath)}`;
        const resultPath = path.join(__dirname, '../../uploads', resultFilename);

        try {
            fs.copyFileSync(originalPath, resultPath);
            return {
                success: true,
                resultPath: `/uploads/${resultFilename}`,
            };
        } catch (error) {
            return {
                success: false,
                error: 'Failed to process image',
            };
        }
    }

    async createGeneration(params: CreateGenerationParams): Promise<GenerationResult> {
        const { userId, file, prompt, style } = params;

        const originalImagePath = `/uploads/${file.filename}`;
        const fullOriginalPath = path.join(__dirname, '../../uploads', file.filename);

        // Simulate generation delay (1-2 seconds)
        await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1000));

        // Simulate generation (with random errors)
        const result = this.simulateGeneration(fullOriginalPath);

        const generationId = uuidv4();
        const status = result.success ? 'completed' : 'failed';

        // Save to database
        const stmt = db.prepare(`
      INSERT INTO generations (id, user_id, original_image, result_image, prompt, style, status, error)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

        stmt.run(
            generationId,
            userId,
            originalImagePath,
            result.resultPath || '',
            prompt,
            style,
            status,
            result.error || null
        );

        // Keep only last 5 generations per user
        this.cleanupOldGenerations(userId);

        if (result.success) {
            const generation = db
                .prepare('SELECT * FROM generations WHERE id = ?')
                .get(generationId) as Generation;

            return {
                success: true,
                data: {
                    id: generation.id,
                    originalImage: generation.original_image,
                    resultImage: generation.result_image,
                    prompt: generation.prompt,
                    style: generation.style,
                    status: generation.status,
                    createdAt: generation.created_at,
                },
            };
        }

        return {
            success: false,
            error: result.error,
        };
    }

    getUserGenerations(userId: string, limit: number = 5) {
        const generations = db
            .prepare(
                `
      SELECT * FROM generations
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `
            )
            .all(userId, limit) as Generation[];

        return generations.map((gen) => ({
            id: gen.id,
            userId: gen.user_id,
            originalImage: gen.original_image,
            resultImage: gen.result_image,
            prompt: gen.prompt,
            style: gen.style,
            status: gen.status,
            error: gen.error,
            createdAt: gen.created_at,
        }));
    }

    getGenerationById(id: string, userId: string) {
        const generation = db
            .prepare(
                `
      SELECT * FROM generations
      WHERE id = ? AND user_id = ?
    `
            )
            .get(id, userId) as Generation | undefined;

        if (!generation) {
            return null;
        }

        return {
            id: generation.id,
            userId: generation.user_id,
            originalImage: generation.original_image,
            resultImage: generation.result_image,
            prompt: generation.prompt,
            style: generation.style,
            status: generation.status,
            error: generation.error,
            createdAt: generation.created_at,
        };
    }

    private cleanupOldGenerations(userId: string) {
        const deleteOld = db.prepare(`
      DELETE FROM generations
      WHERE user_id = ?
      AND id NOT IN (
        SELECT id FROM generations
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT 5
      )
    `);
        deleteOld.run(userId, userId);
    }
}
