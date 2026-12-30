import React from 'react';

export const PostSkeleton: React.FC = () => (
  <div className="ch-card p-5 animate-pulse">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-11 h-11 rounded-full bg-slate-200 dark:bg-slate-800" />
      <div className="space-y-2 flex-1">
        <div className="h-3.5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-20 rounded bg-slate-100 dark:bg-slate-800/70" />
      </div>
    </div>
    <div className="space-y-2.5 mb-4">
      <div className="h-3.5 w-full rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-3.5 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-3.5 w-2/3 rounded bg-slate-100 dark:bg-slate-800/70" />
    </div>
    <div className="h-52 w-full rounded-xl bg-slate-200 dark:bg-slate-800 mb-4" />
    <div className="flex gap-6">
      <div className="h-4 w-12 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-12 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-12 rounded bg-slate-200 dark:bg-slate-800" />
    </div>
  </div>
);

export const UserRowSkeleton: React.FC = () => (
  <div className="flex items-center gap-3 py-2.5 animate-pulse">
    <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
    <div className="flex-1 space-y-1.5">
      <div className="h-3.5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-3 w-20 rounded bg-slate-100 dark:bg-slate-800/70" />
    </div>
    <div className="h-8 w-20 rounded-xl bg-slate-200 dark:bg-slate-800" />
  </div>
);
