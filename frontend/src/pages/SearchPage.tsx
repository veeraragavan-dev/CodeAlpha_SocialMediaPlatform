import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Hash, X } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { UserCard } from '../components/UserCard';
import { PostCard } from '../components/PostCard';
import { PostSkeleton, UserRowSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { useDebounce } from '../hooks/useDebounce';
import api from '../services/api';
import type { Post, User } from '../types';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialTag = searchParams.get('tag') || '';

  const [query, setQuery] = useState(initialQ);
  const [activeTag, setActiveTag] = useState(initialTag);
  const [tab, setTab] = useState<'users' | 'posts'>(initialTag ? 'posts' : 'users');
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    const t = searchParams.get('tag') || '';
    const q = searchParams.get('q') || '';
    if (t) {
      setActiveTag(t);
      setTab('posts');
    } else {
      setActiveTag('');
    }
    if (q !== query && q !== debouncedQuery) {
      setQuery(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = new URLSearchParams();
    if (debouncedQuery.trim()) params.set('q', debouncedQuery.trim());
    if (activeTag) params.set('tag', activeTag);

    Promise.all([
      api.get(`/users/search?q=${encodeURIComponent(debouncedQuery.trim())}`),
      api.get(`/posts?${params.toString()}`),
    ])
      .then(([uRes, pRes]) => {
        if (!active) return;
        setUsers(uRes.data.users || []);
        setPosts(pRes.data.posts || []);
      })
      .catch(() => {
        if (!active) return;
        setUsers([]);
        setPosts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery, activeTag]);

  const clearTag = () => {
    setActiveTag('');
    const next = new URLSearchParams(searchParams);
    next.delete('tag');
    setSearchParams(next);
  };

  return (
    <MainLayout>
      <div className="space-y-5">
        <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">Search</h1>

        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by username, name, or keyword..."
            className="ch-input pl-12 pr-10 py-3 rounded-2xl text-[15px]"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {activeTag && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 px-3 py-1.5 text-sm font-semibold">
              <Hash className="w-3.5 h-3.5" />
              {activeTag}
              <button onClick={clearTag} className="ml-1 hover:text-brand-900 dark:hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 p-1 rounded-xl bg-white dark:bg-surface-dark border border-slate-200/80 dark:border-surface-darkBorder">
          <button
            onClick={() => setTab('users')}
            className={`py-2 rounded-lg text-sm font-semibold transition ${
              tab === 'users'
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            People ({users.length})
          </button>
          <button
            onClick={() => setTab('posts')}
            className={`py-2 rounded-lg text-sm font-semibold transition ${
              tab === 'posts'
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Posts ({posts.length})
          </button>
        </div>

        {loading ? (
          tab === 'users' ? (
            <div className="ch-card p-5 space-y-2">
              <UserRowSkeleton />
              <UserRowSkeleton />
              <UserRowSkeleton />
            </div>
          ) : (
            <div className="space-y-4">
              <PostSkeleton />
              <PostSkeleton />
            </div>
          )
        ) : tab === 'users' ? (
          users.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching people"
              description="Try searching with a different username or display name."
            />
          ) : (
            <div className="space-y-3">
              {users.map((u) => (
                <UserCard key={u._id} profile={u} />
              ))}
            </div>
          )
        ) : posts.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching posts"
            description="No posts matched your search or selected topic."
          />
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onUpdated={(u) => setPosts((prev) => prev.map((p) => (p._id === u._id ? u : p)))}
                onDeleted={(id) => setPosts((prev) => prev.filter((p) => p._id !== id))}
              />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};
