
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-brand-bg/80 backdrop-blur-sm sticky top-0 z-10 border-b border-brand-secondary">
      <div className="container mx-auto px-4 py-3 flex items-center justify-center">
        <h1 className="text-2xl font-bold text-brand-text flex items-center gap-2">
          <span className="text-3xl">🔥</span>
          Hearth
        </h1>
      </div>
    </header>
  );
};
