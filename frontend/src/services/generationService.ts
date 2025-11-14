import api from './api';
import type { Generation, GenerationRequest, GenerationResponse } from '../types';

export const generationService = {
    async createGeneration(data: GenerationRequest): Promise<GenerationResponse> {
        const formData = new FormData();
        formData.append('image', data.image);
        formData.append('prompt', data.prompt);
        formData.append('style', data.style);

        const response = await api.post<GenerationResponse>('/generations', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    async getGenerations(): Promise<Generation[]> {
        const response = await api.get<Generation[]>('/generations');
        return response.data;
    },

    async getGeneration(id: string): Promise<Generation> {
        const response = await api.get<Generation>(`/generations/${id}`);
        return response.data;
    },
};
