import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { generationService } from '../services/generationService';
import ImageUploader from '../components/ImageUploader';
import GenerationForm from '../components/GenerationForm';
import GenerationResult from '../components/GenerationResult';
import GenerationHistory from '../components/GenerationHistory';
import { LogOut, Sparkles } from 'lucide-react';
import type { Generation, GenerationRequest } from '../types';

const StudioPage: React.FC = () => {
    const navigate = useNavigate();
    const user = authService.getStoredUser();
    const [generations, setGenerations] = useState<Generation[]>([]);
    const [currentGeneration, setCurrentGeneration] = useState<Generation | null>(null);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [prompt, setPrompt] = useState('');
    const [style, setStyle] = useState('Vintage Fashion');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);
    const [abortController, setAbortController] = useState<AbortController | null>(null);

    useEffect(() => {
        fetchGenerations();
    }, []);

    const fetchGenerations = async () => {
        try {
            const data = await generationService.getGenerations();
            setGenerations(data);
        } catch (err) {
            console.error('Failed to fetch generations:', err);
        }
    };

    const handleImageSelect = (file: File, preview: string) => {
        setSelectedImage(file);
        setImagePreview(preview);
        setError(null);
    };

    const handleGenerate = async () => {
        if (!selectedImage) {
            setError('Please select an image first');
            return;
        }

        if (!prompt.trim()) {
            setError('Please enter a prompt');
            return;
        }

        setLoading(true);
        setError(null);
        const controller = new AbortController();
        setAbortController(controller);

        try {
            const request: GenerationRequest = {
                image: selectedImage,
                prompt,
                style,
            };

            const result = await generationService.createGeneration(request);
            setCurrentGeneration(result as any);
            setRetryCount(0);
            await fetchGenerations();
        } catch (err: any) {
            const errorMessage = err.response?.data?.message || 'Generation failed';

            if (errorMessage.includes('overloaded') && retryCount < 3) {
                setError(`${errorMessage}. Retry ${retryCount + 1}/3 available.`);
            } else {
                setError(errorMessage);
            }
        } finally {
            setLoading(false);
            setAbortController(null);
        }
    };

    const handleRetry = () => {
        setRetryCount(retryCount + 1);
        handleGenerate();
    };

    const handleAbort = () => {
        if (abortController) {
            abortController.abort();
            setAbortController(null);
        }
        setLoading(false);
        setError('Generation aborted by user');
    };

    const handleSelectGeneration = (generation: Generation) => {
        setCurrentGeneration(generation);
        setPrompt(generation.prompt);
        setStyle(generation.style);
        setImagePreview(`/api${generation.originalImage}`);
    };

    const handleLogout = () => {
        authService.logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
                                <Sparkles className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Modelia AI Studio</h1>
                                <p className="text-sm text-gray-600">Fashion Image Generation</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="text-right">
                                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                                <p className="text-xs text-gray-600">{user?.email}</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
                                title="Logout"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Generation Workspace */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Image Upload */}
                        <ImageUploader
                            onImageSelect={handleImageSelect}
                            imagePreview={imagePreview}
                        />

                        {/* Generation Form */}
                        <GenerationForm
                            prompt={prompt}
                            style={style}
                            onPromptChange={setPrompt}
                            onStyleChange={setStyle}
                            onGenerate={handleGenerate}
                            onRetry={handleRetry}
                            onAbort={handleAbort}
                            loading={loading}
                            error={error}
                            retryCount={retryCount}
                            canRetry={retryCount < 3 && error?.includes('overloaded')}
                        />

                        {/* Result Display */}
                        {currentGeneration && (
                            <GenerationResult generation={currentGeneration} />
                        )}
                    </div>

                    {/* Right Column - Generation History */}
                    <div className="lg:col-span-1">
                        <GenerationHistory
                            generations={generations}
                            onSelect={handleSelectGeneration}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudioPage;
