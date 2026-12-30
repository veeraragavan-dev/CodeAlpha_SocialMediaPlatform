import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Users } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { UserCard } from '../components/UserCard';
import { UserRowSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import api from '../services/api';
import type { User } from '../types';

interface FollowListPageProps {
  type: 'followers' | 'following';
}

export const FollowListPage: React.FC<FollowListPageProps> = ({ type }) => {
  const { username } = useParams<{ username: string }>();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!username) return;
    let active = true;
    setLoading(true);
    api
      .get(`/users/${username}/${type}`)
      .then(({ data }) => {
        if (active) setUsers(data.users || []);
      })
      .catch(() => {
        if (active) setUsers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [username, type]);

  return (
    <MainLayout>
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <Link
            to={`/profile/${username}`}
            className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              @{username}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{type}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-xl bg-white dark:bg-surface-dark border border-slate-200/80 dark:border-surface-darkBorder">
          <Link
            to={`/profile/${username}/followers`}
            className={`text-center py-2 rounded-lg text-sm font-semibold transition ${
              type === 'followers'
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Followers
          </Link>
          <Link
            to={`/profile/${username}/following`}
            className={`text-center py-2 rounded-lg text-sm font-semibold transition ${
              type === 'following'
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Following
          </Link>
        </div>

        {loading ? (
          <div className="ch-card p-5 space-y-2">
            <UserRowSkeleton />
            <UserRowSkeleton />
            <UserRowSkeleton />
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            icon={Users}
            title={type === 'followers' ? 'No followers yet' : 'Not following anyone yet'}
            description={
              type === 'followers'
                ? `When people follow @${username}, they'll appear here.`
                : `Accounts that @${username} follows will appear here.`
            }
          />
        ) : (
          <div className="space-y-3">
            {users.map((u) => (
              <UserCard key={u._id} profile={u} />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};
