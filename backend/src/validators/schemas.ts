import { z } from 'zod';

// Auth validation schemas
export const signupSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name too long'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters').max(100, 'Password too long'),
});

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

// Generation validation schemas
const styleValues = ['Vintage Fashion', 'Modern Minimalist', 'Street Style', 'High Fashion', 'Bohemian'] as const;

export const generationSchema = z.object({
    prompt: z.string().min(1, 'Prompt is required').max(1000, 'Prompt too long'),
    style: z.enum(styleValues),
});

// Types inferred from schemas
export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type GenerationInput = z.infer<typeof generationSchema>;
