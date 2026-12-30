import React, { useEffect, useState } from 'react';
import { X, Loader2, Heart } from 'lucide-react';
import api from '../services/api';
import { UserCard } from './UserCard';
import type { User } from '../types';

interface LikesModalProps {
  postId: string | null;
  onClose: () => void;
}

export const LikesModal: React.FC<LikesModalProps> = ({ postId, onClose }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!postId) return;
    let active = true;
    setLoading(true);
    api
      .get(`/posts/${postId}/likes`)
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
  }, [postId]);

  if (!postId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md ch-card shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-surface-darkBorder">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Liked by
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-5 py-3">
          {loading ? (
            <div className="py-10 flex items-center justify-center text-slate-500 gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Loading likes...</span>
            </div>
          ) : users.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No likes yet. Be the first to like this post!
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-surface-darkBorder">
              {users.map((u) => (
                <UserCard key={u._id} profile={u} compact />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
