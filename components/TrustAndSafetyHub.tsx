import React from 'react';
import { ShieldCheckIcon, VerifiedUserIcon } from './IconComponents';

interface TrustAndSafetyHubProps {
    onVerify: () => void;
}

export const TrustAndSafetyHub: React.FC<TrustAndSafetyHubProps> = ({ onVerify }) => {
    return (
        <section className="text-center p-8 bg-white rounded-2xl shadow-lg border-2 border-brand-primary/50 animate-pulse-bg">
            <div className="flex justify-center text-brand-primary mb-4">
                <ShieldCheckIcon />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-brand-text mb-3">
                Welcome to a Circle of Trust
            </h2>
            <p className="text-brand-text/70 mb-8 max-w-2xl mx-auto">
                Hearth is built on real connections and safety. To ensure every host is real and accountable, we start with a simple one-click verification.
            </p>
            <button
              onClick={onVerify}
              className="px-8 py-4 bg-brand-primary text-white font-bold rounded-lg hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary transition-all duration-200 flex items-center justify-center mx-auto text-lg"
            >
              <VerifiedUserIcon />
              <span className="ml-2">Verify My Identity</span>
            </button>
        </section>
    );
};
