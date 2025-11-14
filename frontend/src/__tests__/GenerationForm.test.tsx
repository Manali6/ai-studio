import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GenerationForm from '../components/GenerationForm';

describe('GenerationForm Component', () => {
    const mockOnSubmit = vi.fn();
    const mockOnAbort = vi.fn();
    const mockOnRetry = vi.fn();

    beforeEach(() => {
        mockOnSubmit.mockClear();
        mockOnAbort.mockClear();
        mockOnRetry.mockClear();
    });

    it('should render prompt and style inputs', () => {
        render(
            <GenerationForm
                prompt=""
                style="realistic"
                onPromptChange={vi.fn()}
                onStyleChange={vi.fn()}
                onSubmit={mockOnSubmit}
                onAbort={mockOnAbort}
                onRetry={mockOnRetry}
                canGenerate={true}
                isGenerating={false}
                error={null}
                retryCount={0}
            />
        );

        expect(
            screen.getByLabelText(/text prompt/i)
        ).toBeInTheDocument();
        expect(screen.getByLabelText(/art style/i)).toBeInTheDocument();
    });

    it('should call onSubmit when generate button is clicked', async () => {
        const user = userEvent.setup();

        render(
            <GenerationForm
                prompt="Test prompt"
                style="realistic"
                onPromptChange={vi.fn()}
                onStyleChange={vi.fn()}
                onSubmit={mockOnSubmit}
                onAbort={mockOnAbort}
                onRetry={mockOnRetry}
                canGenerate={true}
                isGenerating={false}
                error={null}
                retryCount={0}
            />
        );

        const generateButton = screen.getByRole('button', {
            name: /generate/i,
        });
        await user.click(generateButton);

        expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    });

    it('should show loading state during generation', () => {
        render(
            <GenerationForm
                prompt="Test prompt"
                style="realistic"
                onPromptChange={vi.fn()}
                onStyleChange={vi.fn()}
                onSubmit={mockOnSubmit}
                onAbort={mockOnAbort}
                onRetry={mockOnRetry}
                canGenerate={true}
                isGenerating={true}
                error={null}
                retryCount={0}
            />
        );

        expect(screen.getByText(/generating/i)).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: /abort/i })
        ).toBeInTheDocument();
    });

    it('should display error message when error occurs', () => {
        const errorMessage = 'Generation failed';

        render(
            <GenerationForm
                prompt="Test prompt"
                style="realistic"
                onPromptChange={vi.fn()}
                onStyleChange={vi.fn()}
                onSubmit={mockOnSubmit}
                onAbort={mockOnAbort}
                onRetry={mockOnRetry}
                canGenerate={true}
                isGenerating={false}
                error={errorMessage}
                retryCount={1}
            />
        );

        expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it('should show retry button when error occurs', async () => {
        const user = userEvent.setup();

        render(
            <GenerationForm
                prompt="Test prompt"
                style="realistic"
                onPromptChange={vi.fn()}
                onStyleChange={vi.fn()}
                onSubmit={mockOnSubmit}
                onAbort={mockOnAbort}
                onRetry={mockOnRetry}
                canGenerate={true}
                isGenerating={false}
                error="Generation failed"
                retryCount={1}
            />
        );

        const retryButton = screen.getByRole('button', { name: /retry/i });
        expect(retryButton).toBeInTheDocument();

        await user.click(retryButton);
        expect(mockOnRetry).toHaveBeenCalledTimes(1);
    });

    it('should show retry count when retrying', () => {
        render(
            <GenerationForm
                prompt="Test prompt"
                style="realistic"
                onPromptChange={vi.fn()}
                onStyleChange={vi.fn()}
                onSubmit={mockOnSubmit}
                onAbort={mockOnAbort}
                onRetry={mockOnRetry}
                canGenerate={true}
                isGenerating={false}
                error="Generation failed"
                retryCount={2}
            />
        );

        expect(screen.getByText(/attempt 2/i)).toBeInTheDocument();
    });

    it('should call onAbort when abort button is clicked', async () => {
        const user = userEvent.setup();

        render(
            <GenerationForm
                prompt="Test prompt"
                style="realistic"
                onPromptChange={vi.fn()}
                onStyleChange={vi.fn()}
                onSubmit={mockOnSubmit}
                onAbort={mockOnAbort}
                onRetry={mockOnRetry}
                canGenerate={true}
                isGenerating={true}
                error={null}
                retryCount={0}
            />
        );

        const abortButton = screen.getByRole('button', { name: /abort/i });
        await user.click(abortButton);

        expect(mockOnAbort).toHaveBeenCalledTimes(1);
    });

    it('should disable generate button when canGenerate is false', () => {
        render(
            <GenerationForm
                prompt=""
                style="realistic"
                onPromptChange={vi.fn()}
                onStyleChange={vi.fn()}
                onSubmit={mockOnSubmit}
                onAbort={mockOnAbort}
                onRetry={mockOnRetry}
                canGenerate={false}
                isGenerating={false}
                error={null}
                retryCount={0}
            />
        );

        const generateButton = screen.getByRole('button', {
            name: /generate/i,
        });
        expect(generateButton).toBeDisabled();
    });

    it('should have proper ARIA attributes', () => {
        render(
            <GenerationForm
                prompt="Test"
                style="realistic"
                onPromptChange={vi.fn()}
                onStyleChange={vi.fn()}
                onSubmit={mockOnSubmit}
                onAbort={mockOnAbort}
                onRetry={mockOnRetry}
                canGenerate={true}
                isGenerating={false}
                error={null}
                retryCount={0}
            />
        );

        const promptInput = screen.getByLabelText(/text prompt/i);
        expect(promptInput).toHaveAttribute('required');
        expect(promptInput).toHaveAttribute('aria-required', 'true');
    });
});
