import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { Logo } from '../components/Logo';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-surface-canvas dark:bg-surface-darkCanvas text-center">
      <Logo className="mb-8" />
      <p className="font-display font-extrabold text-7xl text-brand-600 dark:text-brand-400">404</p>
      <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white mt-3">
        Page not found
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-2 mb-6">
        The page you’re looking for doesn’t exist or may have been moved.
      </p>
      <div className="flex items-center gap-3">
        <button onClick={() => window.history.back()} className="ch-btn-outline">
          <ArrowLeft className="w-4 h-4" />
          Go back
        </button>
        <Link to="/feed" className="ch-btn-primary">
          <Home className="w-4 h-4" />
          Back to Feed
        </Link>
      </div>
    </div>
  );
};
