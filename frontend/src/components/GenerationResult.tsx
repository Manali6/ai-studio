import React from 'react';
import { CheckCircle, XCircle, Image as ImageIcon } from 'lucide-react';
import type { Generation } from '../types';

interface GenerationResultProps {
    generation: Generation;
}

const GenerationResult: React.FC<GenerationResultProps> = ({ generation }) => {
    const isSuccess = generation.status === 'completed';
    const isFailed = generation.status === 'failed';

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <ImageIcon className="w-5 h-5 mr-2" />
                    Generated Result
                </h2>
                {isSuccess && (
                    <div className="flex items-center text-green-600">
                        <CheckCircle className="w-5 h-5 mr-1" />
                        <span className="text-sm font-medium">Success</span>
                    </div>
                )}
                {isFailed && (
                    <div className="flex items-center text-red-600">
                        <XCircle className="w-5 h-5 mr-1" />
                        <span className="text-sm font-medium">Failed</span>
                    </div>
                )}
            </div>

            {isSuccess && generation.resultImage && (
                <div className="space-y-4">
                    <div className="relative rounded-lg overflow-hidden border border-gray-200">
                        <img
                            src={`/api${generation.resultImage}`}
                            alt="Generated result"
                            className="w-full h-auto"
                        />
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                        <div>
                            <span className="text-sm font-medium text-gray-700">Prompt:</span>
                            <p className="text-sm text-gray-900 mt-1">{generation.prompt}</p>
                        </div>
                        <div>
                            <span className="text-sm font-medium text-gray-700">Style:</span>
                            <p className="text-sm text-gray-900 mt-1">{generation.style}</p>
                        </div>
                    </div>
                </div>
            )}

            {isFailed && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-700">
                        {generation.error || 'Generation failed. Please try again.'}
                    </p>
                </div>
            )}
        </div>
    );
};

export default GenerationResult;
