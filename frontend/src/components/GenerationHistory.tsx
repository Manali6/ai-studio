import React from 'react';
import { Clock, Image as ImageIcon } from 'lucide-react';
import type { Generation } from '../types';
import { formatDate } from '../utils/helpers';

interface GenerationHistoryProps {
    generations: Generation[];
    onSelect: (generation: Generation) => void;
}

const GenerationHistory: React.FC<GenerationHistoryProps> = ({ generations, onSelect }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Recent Generations
            </h2>

            {generations.length === 0 ? (
                <div className="text-center py-12">
                    <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-600 text-sm">No generations yet</p>
                    <p className="text-gray-500 text-xs mt-1">Start by uploading an image</p>
                </div>
            ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto scrollbar-hide">
                    {generations.map((generation) => (
                        <button
                            key={generation.id}
                            onClick={() => onSelect(generation)}
                            className="w-full text-left p-3 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition group"
                        >
                            <div className="flex space-x-3">
                                <div className="flex-shrink-0">
                                    <img
                                        src={`/api${generation.originalImage}`}
                                        alt="Thumbnail"
                                        className="w-16 h-16 object-cover rounded-md border border-gray-200"
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate group-hover:text-primary-700">
                                        {generation.prompt}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-1">{generation.style}</p>
                                    <div className="flex items-center mt-2">
                                        {generation.status === 'completed' && (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                                Completed
                                            </span>
                                        )}
                                        {generation.status === 'failed' && (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                                Failed
                                            </span>
                                        )}
                                        <span className="text-xs text-gray-500 ml-auto">
                                            {formatDate(generation.createdAt)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {generations.length > 0 && (
                <p className="text-xs text-gray-500 mt-4 text-center">
                    Showing last {generations.length} generation{generations.length > 1 ? 's' : ''}
                </p>
            )}
        </div>
    );
};

export default GenerationHistory;
