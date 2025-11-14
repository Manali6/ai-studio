import React from 'react';
import { Loader2, Sparkles, RotateCcw, XCircle } from 'lucide-react';
import { STYLES } from '../types';

interface GenerationFormProps {
    prompt: string;
    style: string;
    onPromptChange: (value: string) => void;
    onStyleChange: (value: string) => void;
    onGenerate: () => void;
    onRetry: () => void;
    onAbort: () => void;
    loading: boolean;
    error: string | null;
    retryCount: number;
    canRetry: boolean;
}

const GenerationForm: React.FC<GenerationFormProps> = ({
    prompt,
    style,
    onPromptChange,
    onStyleChange,
    onGenerate,
    onRetry,
    onAbort,
    loading,
    error,
    retryCount,
    canRetry,
}) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6" role="region" aria-label="Generation settings">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center" id="generation-heading">
                <Sparkles className="w-5 h-5 mr-2" aria-hidden="true" />
                Generation Settings
            </h2>

            <div className="space-y-4">
                {/* Prompt Input */}
                <div>
                    <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
                        Prompt <span className="text-red-500" aria-label="required">*</span>
                    </label>
                    <textarea
                        id="prompt"
                        value={prompt}
                        onChange={(e) => onPromptChange(e.target.value)}
                        placeholder="Describe what you want to generate... (e.g., 'elegant evening gown with floral patterns')"
                        rows={3}
                        required
                        aria-required="true"
                        aria-describedby="prompt-hint"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition resize-none text-gray-900"
                    />
                    <p id="prompt-hint" className="sr-only">
                        Enter a detailed description of the fashion image you want to generate
                    </p>
                </div>

                {/* Style Dropdown */}
                <div>
                    <label htmlFor="style" className="block text-sm font-medium text-gray-700 mb-2">
                        Style <span className="text-red-500" aria-label="required">*</span>
                    </label>
                    <select
                        id="style"
                        value={style}
                        onChange={(e) => onStyleChange(e.target.value)}
                        required
                        aria-required="true"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition text-gray-900"
                    >
                        {STYLES.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Error Display */}
                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg" role="alert" aria-live="assertive">
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-3" role="group" aria-label="Generation actions">
                    {!loading ? (
                        <>
                            <button
                                onClick={onGenerate}
                                className="flex-1 bg-primary-500 text-white py-3 rounded-lg font-semibold hover:bg-primary-600 transition flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                                aria-label="Generate image"
                            >
                                <Sparkles className="w-5 h-5 mr-2" aria-hidden="true" />
                                Generate
                            </button>
                            {canRetry && (
                                <button
                                    onClick={onRetry}
                                    className="px-6 bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
                                    aria-label={`Retry generation, attempt ${retryCount} of 3`}
                                >
                                    <RotateCcw className="w-5 h-5 mr-2" aria-hidden="true" />
                                    Retry ({retryCount}/3)
                                </button>
                            )}
                        </>
                    ) : (
                        <>
                            <button
                                disabled
                                className="flex-1 bg-primary-400 text-white py-3 rounded-lg font-semibold flex items-center justify-center cursor-not-allowed"
                                aria-label="Generation in progress"
                                aria-busy="true"
                            >
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" aria-hidden="true" />
                                Generating...
                            </button>
                            <button
                                onClick={onAbort}
                                className="px-6 bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                                aria-label="Abort generation"
                            >
                                <XCircle className="w-5 h-5 mr-2" aria-hidden="true" />
                                Abort
                            </button>
                        </>
                    )}
                </div>

                {loading && (
                    <div className="text-center text-sm text-gray-600" role="status" aria-live="polite">
                        <p>Processing your request... This may take a moment.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GenerationForm;
