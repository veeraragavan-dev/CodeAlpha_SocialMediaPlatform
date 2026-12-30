import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Image as ImageIcon, Loader2, Sparkles, Compass, PenSquare } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { PostCard } from '../components/PostCard';
import { PostSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { Avatar } from '../components/Avatar';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/format';
import type { Pagination, Post } from '../types';

export const HomeFeedPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'all' | 'following'>('all');
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    hasMore: false,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const fetchPosts = useCallback(async (targetPage: number, targetMode: 'all' | 'following', append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      setError('');
    }
    try {
      const { data } = await api.get(`/posts?mode=${targetMode}&page=${targetPage}&limit=10`);
      setPosts((prev) => (append ? [...prev, ...(data.posts || [])] : data.posts || []));
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(extractApiError(err, 'Could not load feed. Please try again.'));
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(1, mode, false);
  }, [mode, fetchPosts]);

  const handleUpdated = (updated: Post) => {
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
  };

  const handleDeleted = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  return (
    <MainLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
            Home Feed
          </h1>
          <div className="inline-flex p-1 rounded-xl bg-white dark:bg-surface-dark border border-slate-200/80 dark:border-surface-darkBorder">
            <button
              onClick={() => setMode('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                mode === 'all'
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              For You
            </button>
            {isAuthenticated && (
              <button
                onClick={() => setMode('following')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  mode === 'following'
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Following
              </button>
            )}
          </div>
        </div>

        {/* Quick composer card */}
        {isAuthenticated && user && (
          <Link
            to="/create"
            className="ch-card p-4 flex items-center gap-3.5 hover:border-brand-300 dark:hover:border-brand-700 transition group"
          >
            <Avatar src={user.avatarUrl} name={user.fullName} size="md" />
            <div className="flex-1 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 px-4 py-2.5 text-sm text-slate-500 dark:text-slate-400 group-hover:bg-slate-100 dark:group-hover:bg-slate-800 transition">
              Share something with ConnectHub, {user.fullName.split(' ')[0]}...
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-brand-600 dark:text-brand-400 font-semibold text-sm px-2">
              <ImageIcon className="w-4 h-4" />
              <span>Post</span>
            </div>
          </Link>
        )}

        {error && (
          <div className="ch-card p-4 border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 flex items-center justify-between gap-4">
            <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
            <button
              onClick={() => fetchPosts(1, mode, false)}
              className="ch-btn-outline text-xs py-1.5 px-3"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <PostSkeleton />
            <PostSkeleton />
            <PostSkeleton />
          </div>
        ) : posts.length === 0 ? (
          <EmptyState
            icon={mode === 'following' ? Compass : Sparkles}
            title={mode === 'following' ? 'Your following feed is quiet' : 'No posts yet'}
            description={
              mode === 'following'
                ? 'Follow more creators to see their latest posts right here.'
                : 'Be the first to start a conversation on ConnectHub!'
            }
            action={
              <Link
                to={mode === 'following' ? '/explore' : isAuthenticated ? '/create' : '/register'}
                className="ch-btn-primary"
              >
                <PenSquare className="w-4 h-4" />
                {mode === 'following' ? 'Explore Users' : 'Create First Post'}
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onUpdated={handleUpdated}
                onDeleted={handleDeleted}
              />
            ))}

            {pagination.hasMore && (
              <div className="pt-2 flex justify-center">
                <button
                  onClick={() => fetchPosts(pagination.page + 1, mode, true)}
                  disabled={loadingMore}
                  className="ch-btn-outline px-6"
                >
                  {loadingMore && <Loader2 className="w-4 h-4 animate-spin" />}
                  {loadingMore ? 'Loading more...' : 'Load more posts'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
};
