import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ImageUploader from '../components/ImageUploader';

describe('ImageUploader Component', () => {
    const mockOnImageSelect = vi.fn();
    const mockOnRemove = vi.fn();

    beforeEach(() => {
        mockOnImageSelect.mockClear();
        mockOnRemove.mockClear();
    });

    it('should render upload area when no image is selected', () => {
        render(
            <ImageUploader
                image={null}
                preview={null}
                onImageSelect={mockOnImageSelect}
                onRemove={mockOnRemove}
            />
        );

        expect(
            screen.getByText(/drag & drop an image here/i)
        ).toBeInTheDocument();
        expect(screen.getByText(/click to browse/i)).toBeInTheDocument();
    });

    it('should display preview when image is provided', () => {
        const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
        const mockPreview = 'data:image/jpeg;base64,test';

        render(
            <ImageUploader
                image={mockFile}
                preview={mockPreview}
                onImageSelect={mockOnImageSelect}
                onRemove={mockOnRemove}
            />
        );

        const img = screen.getByAltText('Upload preview');
        expect(img).toBeInTheDocument();
        expect(img).toHaveAttribute('src', mockPreview);
    });

    it('should call onRemove when remove button is clicked', async () => {
        const user = userEvent.setup();
        const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
        const mockPreview = 'data:image/jpeg;base64,test';

        render(
            <ImageUploader
                image={mockFile}
                preview={mockPreview}
                onImageSelect={mockOnImageSelect}
                onRemove={mockOnRemove}
            />
        );

        const removeButton = screen.getByRole('button', { name: /remove/i });
        await user.click(removeButton);

        expect(mockOnRemove).toHaveBeenCalledTimes(1);
    });

    it('should handle file input change', async () => {
        const user = userEvent.setup();
        const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });

        render(
            <ImageUploader
                image={null}
                preview={null}
                onImageSelect={mockOnImageSelect}
                onRemove={mockOnRemove}
            />
        );

        const input = screen.getByLabelText(/upload image/i);
        await user.upload(input, mockFile);

        await waitFor(() => {
            expect(mockOnImageSelect).toHaveBeenCalledWith(
                mockFile,
                expect.any(String)
            );
        });
    });

    it('should have proper ARIA attributes', () => {
        render(
            <ImageUploader
                image={null}
                preview={null}
                onImageSelect={mockOnImageSelect}
                onRemove={mockOnRemove}
            />
        );

        const input = screen.getByLabelText(/upload image/i);
        expect(input).toHaveAttribute('type', 'file');
        expect(input).toHaveAttribute('accept', 'image/jpeg,image/png');
    });

    it('should support keyboard navigation', async () => {
        const user = userEvent.setup();
        const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });

        render(
            <ImageUploader
                image={null}
                preview={null}
                onImageSelect={mockOnImageSelect}
                onRemove={mockOnRemove}
            />
        );

        const browseButton = screen.getByRole('button', { name: /click to browse/i });

        // Tab to button
        await user.tab();
        expect(browseButton).toHaveFocus();

        // Simulate file selection via keyboard
        const input = screen.getByLabelText(/upload image/i);
        await user.upload(input, mockFile);

        await waitFor(() => {
            expect(mockOnImageSelect).toHaveBeenCalled();
        });
    });
});
