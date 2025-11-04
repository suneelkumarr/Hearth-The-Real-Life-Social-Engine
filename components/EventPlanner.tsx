import React, { useState } from 'react';
import { HeartIcon, LeafIcon } from './IconComponents';

interface EventPlannerProps {
  onGeneratePlan: (prompt: string, dynamics: string[], dietaryNeeds: string) => void;
  isLoading: boolean;
  isVerified: boolean;
}

const placeholderExamples = [
    "a cozy board game night for 4-6 friends...",
    "a chill sunday afternoon hike followed by pizza...",
    "a creative cocktail making evening...",
    "a potluck dinner with a 'childhood favorites' theme...",
    "a book club meeting for a new sci-fi novel...",
];

const socialDynamics = [
    'Introvert-friendly',
    'High-energy',
    'Deep conversations',
    'Creative & Artsy',
    'Competitive fun',
    'Relaxed & Chill'
];

export const EventPlanner: React.FC<EventPlannerProps> = ({ onGeneratePlan, isLoading, isVerified }) => {
  const [prompt, setPrompt] = useState('');
  const [selectedDynamics, setSelectedDynamics] = useState<string[]>([]);
  const [dietaryNeeds, setDietaryNeeds] = useState('');
  const [placeholder, setPlaceholder] = useState(placeholderExamples[0]);

  React.useEffect(() => {
    const intervalId = setInterval(() => {
      setPlaceholder(prev => {
        const currentIndex = placeholderExamples.indexOf(prev);
        const nextIndex = (currentIndex + 1) % placeholderExamples.length;
        return placeholderExamples[nextIndex];
      });
    }, 4000);
    return () => clearInterval(intervalId);
  }, []);

  const handleDynamicToggle = (dynamic: string) => {
    setSelectedDynamics(prev => 
        prev.includes(dynamic) 
        ? prev.filter(d => d !== dynamic) 
        : [...prev, dynamic]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && isVerified) {
      onGeneratePlan(prompt, selectedDynamics, dietaryNeeds);
    }
  };

  const isDisabled = isLoading || !isVerified;

  return (
    <section className="text-center p-6 md:p-8 bg-white rounded-2xl shadow-lg border border-brand-secondary">
      <h2 className="text-3xl md:text-4xl font-bold text-brand-text mb-2">
        Turn an idea into a gathering
      </h2>
      <p className="text-brand-text/70 mb-6 max-w-2xl mx-auto">
        Just describe the vibe. Hearth's AI will craft a complete plan with a menu, playlist, icebreakers, and more to get you started.
      </p>
      <form onSubmit={handleSubmit} className="space-y-6">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={`e.g., ${placeholder}`}
          className={`w-full p-4 rounded-lg border-2 border-brand-secondary focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition duration-200 resize-none ${isDisabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          rows={2}
          disabled={isDisabled}
          aria-label="Event idea input"
        />

        <div className="text-left">
            <h3 className="text-lg font-semibold text-brand-text mb-2 flex items-center gap-2">
                <HeartIcon />
                Social Chemistry
            </h3>
            <div className="flex flex-wrap gap-2">
                {socialDynamics.map(dynamic => (
                    <button
                        type="button"
                        key={dynamic}
                        onClick={() => handleDynamicToggle(dynamic)}
                        className={`px-3 py-1.5 text-sm font-medium rounded-full border-2 transition-colors duration-200 ${
                            selectedDynamics.includes(dynamic)
                                ? 'bg-brand-primary border-brand-primary text-white'
                                : 'bg-white border-brand-secondary hover:border-brand-primary/50 text-brand-text/80'
                        }`}
                        disabled={isDisabled}
                        aria-pressed={selectedDynamics.includes(dynamic)}
                    >
                        {dynamic}
                    </button>
                ))}
            </div>
        </div>
        
        <div className="text-left">
            <h3 className="text-lg font-semibold text-brand-text mb-2 flex items-center gap-2">
                <LeafIcon />
                Dietary Needs
            </h3>
             <input
              type="text"
              value={dietaryNeeds}
              onChange={(e) => setDietaryNeeds(e.target.value)}
              placeholder="e.g., vegetarian, nut allergy, gluten-free"
              className={`w-full p-3 rounded-lg border-2 border-brand-secondary focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition duration-200 ${isDisabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              disabled={isDisabled}
              aria-label="Dietary needs input"
            />
        </div>

        <button
          type="submit"
          disabled={isDisabled || !prompt.trim()}
          className="w-full px-8 py-4 bg-brand-primary text-white font-bold rounded-lg hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary transition-all duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center text-lg"
        >
          {isLoading ? 'Creating...' : 'Generate Plan'}
        </button>
      </form>
    </section>
  );
};
