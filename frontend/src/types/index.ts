export interface User {
    id: string;
    email: string;
    name: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface SignupCredentials {
    name: string;
    email: string;
    password: string;
}

export interface Generation {
    id: string;
    userId: string;
    originalImage: string;
    resultImage: string;
    prompt: string;
    style: string;
    status: 'pending' | 'completed' | 'failed';
    error?: string;
    createdAt: string;
}

export interface GenerationRequest {
    image: File;
    prompt: string;
    style: string;
}

export interface GenerationResponse {
    id: string;
    originalImage: string;
    resultImage: string;
    prompt: string;
    style: string;
    status: string;
    createdAt: string;
}

export interface ApiError {
    message: string;
    retryable?: boolean;
}

export const STYLES = [
    'Vintage Fashion',
    'Modern Minimalist',
    'Street Style',
    'High Fashion',
    'Bohemian',
] as const;

export type Style = typeof STYLES[number];
