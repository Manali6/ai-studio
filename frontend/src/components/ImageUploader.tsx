import React, { useRef } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';
import { validateImageFile } from '../utils/helpers';

interface ImageUploaderProps {
    onImageSelect: (file: File, preview: string) => void;
    imagePreview: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, imagePreview }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [error, setError] = React.useState<string | null>(null);
    const [isDragging, setIsDragging] = React.useState(false);

    const handleFileSelect = (file: File) => {
        const validation = validateImageFile(file);

        if (!validation.valid) {
            setError(validation.error || 'Invalid file');
            return;
        }

        setError(null);
        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = e.target?.result as string;
            onImageSelect(file, preview);
        };
        reader.readAsDataURL(file);
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleClear = () => {
        onImageSelect(null as any, null as any);
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6" role="region" aria-label="Image upload section">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center" id="upload-heading">
                    <ImageIcon className="w-5 h-5 mr-2" aria-hidden="true" />
                    Upload Image
                </h2>
                {imagePreview && (
                    <button
                        onClick={handleClear}
                        className="text-sm text-gray-600 hover:text-red-600 flex items-center transition focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded"
                        aria-label="Clear selected image"
                    >
                        <X className="w-4 h-4 mr-1" aria-hidden="true" />
                        Clear
                    </button>
                )}
            </div>

            {!imagePreview ? (
                <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition ${isDragging
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                    role="button"
                    tabIndex={0}
                    aria-labelledby="upload-heading"
                    aria-describedby="upload-description"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                        }
                    }}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/jpg"
                        onChange={handleFileInput}
                        className="hidden"
                        id="image-upload-input"
                        aria-label="Upload image file"
                    />

                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" aria-hidden="true" />

                    <p className="text-gray-700 font-medium mb-2">
                        Drop your image here, or click to browse
                    </p>
                    <p className="text-sm text-gray-500 mb-4" id="upload-description">
                        JPEG or PNG • Max 10MB
                    </p>

                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                        aria-label="Select image from computer"
                    >
                        Select Image
                    </button>
                </div>
            ) : (
                <div className="relative" role="img" aria-label="Selected image preview">
                    <img
                        src={imagePreview}
                        alt="Selected image preview"
                        className="w-full h-auto rounded-lg border border-gray-200"
                    />
                </div>
            )}

            {error && (
                <div
                    className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700"
                    role="alert"
                    aria-live="assertive"
                >
                    {error}
                </div>
            )}
        </div>
    );
};

export default ImageUploader;
