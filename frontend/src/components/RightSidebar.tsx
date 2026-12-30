import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Hash, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { UserCard } from './UserCard';
import { UserRowSkeleton } from './Skeleton';
import type { TrendingTag, User } from '../types';

export const RightSidebar: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [suggested, setSuggested] = useState<User[]>([]);
  const [tags, setTags] = useState<TrendingTag[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoadingUsers(true);
      try {
        const [usersRes, tagsRes] = await Promise.all([
          isAuthenticated ? api.get('/users/suggested?limit=4') : api.get('/users/explore?limit=4'),
          api.get('/posts/trending/tags'),
        ]);
        if (active) {
          setSuggested(usersRes.data.users || []);
          setTags(tagsRes.data.tags || []);
        }
      } catch {
        // ignore sidebar errors
      } finally {
        if (active) setLoadingUsers(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    } else {
      navigate('/search');
    }
  };

  return (
    <aside className="hidden lg:flex flex-col gap-5 w-80 shrink-0 sticky top-6 self-start">
      <form onSubmit={handleSearch} className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people or posts..."
          className="ch-input pl-10 pr-4 rounded-2xl bg-white dark:bg-surface-dark"
        />
      </form>

      <div className="ch-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
            Who to follow
          </h3>
          <Link
            to="/explore"
            className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5"
          >
            See all
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loadingUsers ? (
          <div className="space-y-1">
            <UserRowSkeleton />
            <UserRowSkeleton />
            <UserRowSkeleton />
          </div>
        ) : suggested.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
            You’re all caught up with community suggestions.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-surface-darkBorder">
            {suggested.map((u) => (
              <UserCard key={u._id} profile={u} compact />
            ))}
          </div>
        )}
      </div>

      {tags.length > 0 && (
        <div className="ch-card p-4">
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white mb-3">
            Trending topics
          </h3>
          <div className="flex flex-wrap gap-2">
            {tags.map((item) => (
              <Link
                key={item.tag}
                to={`/search?tag=${encodeURIComponent(item.tag)}`}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-700 dark:hover:text-brand-300 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 transition"
              >
                <Hash className="w-3 h-3 opacity-70" />
                {item.tag}
                <span className="text-[11px] opacity-60 ml-0.5">{item.count}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-slate-400 dark:text-slate-500 px-2">
        ConnectHub · CodeAlpha Task 2 · Built by Veeraragavan
      </p>
    </aside>
  );
};
