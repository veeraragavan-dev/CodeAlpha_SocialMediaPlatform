import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Loader2 } from 'lucide-react';
import { Avatar } from './Avatar';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/format';
import type { User } from '../types';

interface UserCardProps {
  profile: User;
  compact?: boolean;
  onFollowChange?: (userId: string, isFollowing: boolean) => void;
}

export const UserCard: React.FC<UserCardProps> = ({
  profile,
  compact = false,
  onFollowChange,
}) => {
  const { user, isAuthenticated, updateUserLocal } = useAuth();
  const { showToast } = useToast();
  const [isFollowing, setIsFollowing] = useState(Boolean(profile.isFollowing));
  const [loading, setLoading] = useState(false);

  const isSelf = user?._id === profile._id;

  const handleFollow = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      showToast('Please log in to follow people.', 'info');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post(`/users/${profile._id}/follow`);
      setIsFollowing(data.isFollowing);
      onFollowChange?.(profile._id, data.isFollowing);
      if (user) {
        updateUserLocal({
          followingCount: Math.max(0, user.followingCount + (data.isFollowing ? 1 : -1)),
        });
      }
      showToast(data.message, 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Could not update follow status.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`flex items-center justify-between gap-3 ${
        compact ? 'py-2' : 'ch-card p-4 hover:border-slate-300 dark:hover:border-slate-700 transition'
      }`}
    >
      <Link to={`/profile/${profile.username}`} className="flex items-center gap-3 min-w-0 flex-1">
        <Avatar src={profile.avatarUrl} name={profile.fullName} size={compact ? 'sm' : 'md'} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {profile.fullName}
            </p>
            {profile.isVerified && (
              <BadgeCheck className="w-4 h-4 text-brand-500 shrink-0" />
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">@{profile.username}</p>
          {!compact && profile.bio && (
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
              {profile.bio}
            </p>
          )}
        </div>
      </Link>

      {!isSelf && (
        <button
          onClick={handleFollow}
          disabled={loading}
          className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition flex items-center gap-1.5 ${
            isFollowing
              ? 'border border-slate-200 dark:border-surface-darkBorder text-slate-700 dark:text-slate-200 hover:border-rose-300 hover:text-rose-600 dark:hover:border-rose-800 dark:hover:text-rose-400'
              : 'bg-brand-600 hover:bg-brand-700 text-white'
          }`}
        >
          {loading && <Loader2 className="w-3 h-3 animate-spin" />}
          {isFollowing ? 'Following' : 'Follow'}
        </button>
      )}
    </div>
  );
};
