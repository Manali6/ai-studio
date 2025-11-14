import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import StudioPage from '../pages/StudioPage';
import * as generationService from '../services/generationService';

// Mock the generation service
vi.mock('../services/generationService', () => ({
    generateImage: vi.fn(),
    getGenerations: vi.fn(),
}));

// Mock auth context
vi.mock('../context/AuthContext', () => ({
    useAuth: () => ({
        user: { id: '1', name: 'Test User', email: 'test@example.com' },
        logout: vi.fn(),
    }),
}));

const renderStudioPage = () => {
    return render(
        <BrowserRouter>
            <StudioPage />
        </BrowserRouter>
    );
};

describe('StudioPage Integration Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        (generationService.getGenerations as any).mockResolvedValue([]);
    });

    it('should render all main components', async () => {
        renderStudioPage();

        await waitFor(() => {
            expect(
                screen.getByText(/drag & drop an image/i)
            ).toBeInTheDocument();
            expect(screen.getByLabelText(/text prompt/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/art style/i)).toBeInTheDocument();
        });
    });

    it('should handle complete generation flow: upload → prompt → generate → success', async () => {
        const user = userEvent.setup();
        const mockGeneration = {
            id: '1',
            prompt: 'A beautiful landscape',
            style: 'realistic',
            imageUrl: '/uploads/input.jpg',
            resultUrl: '/uploads/result.jpg',
            status: 'completed',
            createdAt: new Date().toISOString(),
        };

        (generationService.generateImage as any).mockResolvedValue(
            mockGeneration
        );
        (generationService.getGenerations as any).mockResolvedValue([
            mockGeneration,
        ]);

        renderStudioPage();

        // Upload image
        const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
        const fileInput = screen.getByLabelText(/upload image/i);
        await user.upload(fileInput, mockFile);

        // Enter prompt
        const promptInput = screen.getByLabelText(/text prompt/i);
        await user.type(promptInput, 'A beautiful landscape');

        // Click generate
        const generateButton = screen.getByRole('button', {
            name: /generate/i,
        });
        await user.click(generateButton);

        // Wait for loading state
        await waitFor(() => {
            expect(screen.getByText(/generating/i)).toBeInTheDocument();
        });

        // Wait for success
        await waitFor(
            () => {
                expect(screen.getByText(/generation complete/i)).toBeInTheDocument();
            },
            { timeout: 3000 }
        );

        // Check history updated
        await waitFor(() => {
            expect(generationService.getGenerations).toHaveBeenCalled();
        });
    });

    it('should handle generation error and retry flow', async () => {
        const user = userEvent.setup();

        // First call fails, second succeeds
        (generationService.generateImage as any)
            .mockRejectedValueOnce(new Error('Generation failed'))
            .mockResolvedValueOnce({
                id: '1',
                prompt: 'Test',
                style: 'realistic',
                resultUrl: '/uploads/result.jpg',
                status: 'completed',
            });

        renderStudioPage();

        // Setup and generate
        const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
        const fileInput = screen.getByLabelText(/upload image/i);
        await user.upload(fileInput, mockFile);

        const promptInput = screen.getByLabelText(/text prompt/i);
        await user.type(promptInput, 'Test prompt');

        const generateButton = screen.getByRole('button', {
            name: /generate/i,
        });
        await user.click(generateButton);

        // Wait for error
        await waitFor(
            () => {
                expect(screen.getByText(/generation failed/i)).toBeInTheDocument();
            },
            { timeout: 3000 }
        );

        // Click retry
        const retryButton = screen.getByRole('button', { name: /retry/i });
        await user.click(retryButton);

        // Wait for success
        await waitFor(
            () => {
                expect(screen.getByText(/generation complete/i)).toBeInTheDocument();
            },
            { timeout: 3000 }
        );
    });

    it('should handle abort functionality', async () => {
        const user = userEvent.setup();

        // Mock a slow generation
        (generationService.generateImage as any).mockImplementation(
            () =>
                new Promise((resolve) => {
                    setTimeout(
                        () =>
                            resolve({
                                id: '1',
                                resultUrl: '/uploads/result.jpg',
                            }),
                        5000
                    );
                })
        );

        renderStudioPage();

        // Setup and generate
        const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
        const fileInput = screen.getByLabelText(/upload image/i);
        await user.upload(fileInput, mockFile);

        const promptInput = screen.getByLabelText(/text prompt/i);
        await user.type(promptInput, 'Test');

        const generateButton = screen.getByRole('button', {
            name: /generate/i,
        });
        await user.click(generateButton);

        // Wait for generating state
        await waitFor(() => {
            expect(screen.getByText(/generating/i)).toBeInTheDocument();
        });

        // Click abort
        const abortButton = screen.getByRole('button', { name: /abort/i });
        await user.click(abortButton);

        // Should return to ready state
        await waitFor(() => {
            expect(screen.queryByText(/generating/i)).not.toBeInTheDocument();
        });
    });

    it('should limit retries to 3 attempts', async () => {
        const user = userEvent.setup();

        // Always fail
        (generationService.generateImage as any).mockRejectedValue(
            new Error('Generation failed')
        );

        renderStudioPage();

        // Setup
        const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
        const fileInput = screen.getByLabelText(/upload image/i);
        await user.upload(fileInput, mockFile);

        const promptInput = screen.getByLabelText(/text prompt/i);
        await user.type(promptInput, 'Test');

        // First attempt
        const generateButton = screen.getByRole('button', {
            name: /generate/i,
        });
        await user.click(generateButton);

        await waitFor(() => {
            expect(screen.getByText(/generation failed/i)).toBeInTheDocument();
        });

        // Retry attempts (up to 2 more times)
        for (let i = 0; i < 2; i++) {
            const retryButton = screen.getByRole('button', { name: /retry/i });
            await user.click(retryButton);

            await waitFor(() => {
                expect(
                    screen.getByText(/generation failed/i)
                ).toBeInTheDocument();
            });
        }

        // After 3 attempts, should show max retries message or disable retry
        expect(generationService.generateImage).toHaveBeenCalledTimes(3);
    });

    it('should display loading state correctly', async () => {
        const user = userEvent.setup();

        (generationService.generateImage as any).mockImplementation(
            () =>
                new Promise((resolve) => {
                    setTimeout(
                        () =>
                            resolve({
                                id: '1',
                                resultUrl: '/uploads/result.jpg',
                            }),
                        1000
                    );
                })
        );

        renderStudioPage();

        const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
        const fileInput = screen.getByLabelText(/upload image/i);
        await user.upload(fileInput, mockFile);

        const promptInput = screen.getByLabelText(/text prompt/i);
        await user.type(promptInput, 'Test');

        const generateButton = screen.getByRole('button', {
            name: /generate/i,
        });
        await user.click(generateButton);

        // Should show loading state
        await waitFor(() => {
            expect(screen.getByText(/generating/i)).toBeInTheDocument();
            expect(
                screen.getByRole('button', { name: /abort/i })
            ).toBeInTheDocument();
            expect(
                screen.queryByRole('button', { name: /generate/i })
            ).not.toBeInTheDocument();
        });
    });
});
