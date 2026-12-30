import React, { useEffect, useState } from 'react';
import { Users, Flame } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { UserCard } from '../components/UserCard';
import { PostCard } from '../components/PostCard';
import { PostSkeleton, UserRowSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import api from '../services/api';
import type { Post, User } from '../types';

export const ExplorePage: React.FC = () => {
  const [tab, setTab] = useState<'users' | 'posts'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.get('/users/explore?limit=24'), api.get('/posts/explore?limit=20')])
      .then(([uRes, pRes]) => {
        if (!active) return;
        setUsers(uRes.data.users || []);
        setPosts(pRes.data.posts || []);
      })
      .catch(() => {
        // leave empty
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <MainLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
              Explore
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Discover people and recent posts across ConnectHub
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-xl bg-white dark:bg-surface-dark border border-slate-200/80 dark:border-surface-darkBorder">
          <button
            onClick={() => setTab('users')}
            className={`inline-flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition ${
              tab === 'users'
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            People
          </button>
          <button
            onClick={() => setTab('posts')}
            className={`inline-flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition ${
              tab === 'posts'
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4" />
            Recent Posts
          </button>
        </div>

        {loading ? (
          tab === 'users' ? (
            <div className="ch-card p-5 space-y-2">
              <UserRowSkeleton />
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
              icon={Users}
              title="No users to explore yet"
              description="Invite friends to join ConnectHub and grow the community."
            />
          ) : (
            <div className="grid sm:grid-cols-2 gap-3.5">
              {users.map((u) => (
                <UserCard key={u._id} profile={u} />
              ))}
            </div>
          )
        ) : posts.length === 0 ? (
          <EmptyState
            icon={Flame}
            title="No posts discovered yet"
            description="Recent posts shared by members will show up here."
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
