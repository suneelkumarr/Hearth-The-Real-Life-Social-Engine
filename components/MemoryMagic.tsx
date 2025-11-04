import React, { useState } from 'react';
import { generateEventImage } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';
import { CameraIcon, SparklesIcon } from './IconComponents';

interface MemoryMagicProps {
    title: string;
    description: string;
}

export const MemoryMagic: React.FC<MemoryMagicProps> = ({ title, description }) => {
    const [image, setImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasGenerated, setHasGenerated] = useState(false);

    const handleGenerateImage = async () => {
        setIsLoading(true);
        setError(null);
        setHasGenerated(true);
        try {
            const imageData = await generateEventImage(title, description);
            setImage(`data:image/png;base64,${imageData}`);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    if (hasGenerated) {
        return (
             <section className="text-center p-6 md:p-8 bg-white rounded-2xl shadow-lg border border-brand-secondary">
                <h2 className="text-3xl font-bold text-brand-text mb-4 flex items-center justify-center gap-2">
                    <SparklesIcon />
                    Memory Magic
                </h2>
                {isLoading && (
                    <div className="flex flex-col items-center justify-center text-center h-64">
                        <LoadingSpinner />
                        <p className="mt-4 text-brand-text/80">Visualizing the moment...</p>
                    </div>
                )}
                {error && (
                    <div className="text-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
                        <p>{error}</p>
                    </div>
                )}
                {image && !isLoading && (
                    <div className="mt-4 animate-fade-in">
                        <img src={image} alt={`AI generated memory of ${title}`} className="rounded-lg shadow-md mx-auto max-h-[512px]" />
                        <p className="text-sm text-brand-text/60 mt-2 italic">An AI-generated glimpse into your future memory.</p>
                    </div>
                )}
             </section>
        );
    }


    return (
        <section className="text-center p-8 bg-brand-secondary/50 rounded-2xl border-2 border-dashed border-brand-secondary">
            <h2 className="text-3xl font-bold text-brand-text mb-2">Want a preview?</h2>
            <p className="text-brand-text/70 mb-6 max-w-2xl mx-auto">
                Use Hearth's Memory Magic to visualize the vibe of your gathering before it even happens.
            </p>
            <button
              onClick={handleGenerateImage}
              disabled={isLoading}
              className="px-8 py-4 bg-brand-accent text-brand-text font-bold rounded-lg hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-accent transition-all duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center mx-auto"
            >
              <CameraIcon />
              <span className="ml-2">Visualize a Memory</span>
            </button>
        </section>
    );
};