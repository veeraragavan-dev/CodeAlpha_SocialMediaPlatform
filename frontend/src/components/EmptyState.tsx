import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description, action }) => (
  <div className="ch-card px-6 py-12 text-center flex flex-col items-center">
    <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-slate-500 dark:text-slate-400">
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-1.5">
      {title}
    </h3>
    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-5">{description}</p>
    {action}
  </div>
);
