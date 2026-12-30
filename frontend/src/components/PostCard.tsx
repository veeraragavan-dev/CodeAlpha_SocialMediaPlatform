import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Pencil,
  Trash2,
  BadgeCheck,
  X,
  Check,
  Loader2,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { LikesModal } from './LikesModal';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError, formatCount, formatRelativeTime, resolveMediaUrl } from '../utils/format';
import type { Post } from '../types';

interface PostCardProps {
  post: Post;
  onUpdated?: (updated: Post) => void;
  onDeleted?: (postId: string) => void;
  showFullContent?: boolean;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onUpdated,
  onDeleted,
  showFullContent = false,
}) => {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [likeAnimating, setLikeAnimating] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [likesModalOpen, setLikesModalOpen] = useState(false);

  const isOwner = user?._id === post.author?._id;
  const mediaUrl = resolveMediaUrl(post.imageUrl);

  const handleToggleLike = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to like posts.', 'info');
      navigate('/login');
      return;
    }

    const prevLiked = isLiked;
    const prevCount = likesCount;
    setIsLiked(!prevLiked);
    setLikesCount(Math.max(0, prevCount + (prevLiked ? -1 : 1)));
    if (!prevLiked) {
      setLikeAnimating(true);
      window.setTimeout(() => setLikeAnimating(false), 380);
    }

    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      setIsLiked(data.isLiked);
      setLikesCount(data.likesCount);
    } catch (err) {
      setIsLiked(prevLiked);
      setLikesCount(prevCount);
      showToast(extractApiError(err, 'Failed to update like.'), 'error');
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/post/${post._id}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Post link copied to clipboard.', 'success');
    } catch {
      showToast('Link ready: ' + url, 'info');
    }
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim() && !post.imageUrl) {
      showToast('Post cannot be empty.', 'error');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.put(`/posts/${post._id}`, { content: editContent.trim() });
      setIsEditing(false);
      onUpdated?.(data.post);
      showToast('Post updated.', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Could not update post.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post permanently?')) return;
    setDeleting(true);
    try {
      await api.delete(`/posts/${post._id}`);
      showToast('Post deleted.', 'success');
      onDeleted?.(post._id);
    } catch (err) {
      showToast(extractApiError(err, 'Could not delete post.'), 'error');
      setDeleting(false);
    }
  };

  const renderContentWithTags = (text: string) => {
    const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
    return parts.map((part, i) => {
      if (part.startsWith('#') && part.length > 1) {
        const tag = part.slice(1).toLowerCase();
        return (
          <Link
            key={i}
            to={`/search?tag=${encodeURIComponent(tag)}`}
            onClick={(e) => e.stopPropagation()}
            className="text-brand-600 dark:text-brand-400 hover:underline font-medium"
          >
            {part}
          </Link>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  return (
    <>
      <article className="ch-card p-5 animate-fade-in hover:border-slate-300/80 dark:hover:border-slate-700/80 transition">
        <div className="flex items-start justify-between gap-3 mb-3">
          <Link
            to={`/profile/${post.author.username}`}
            className="flex items-center gap-3 min-w-0 group"
          >
            <Avatar src={post.author.avatarUrl} name={post.author.fullName} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition truncate">
                  {post.author.fullName}
                </span>
                {post.author.isVerified && (
                  <BadgeCheck className="w-4 h-4 text-brand-500 shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="truncate">@{post.author.username}</span>
                <span>·</span>
                <time dateTime={post.createdAt}>{formatRelativeTime(post.createdAt)}</time>
              </div>
            </div>
          </Link>

          {isOwner && (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition"
                aria-label="Post options"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-1.5 w-40 ch-card shadow-lg py-1.5 z-20">
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        setEditContent(post.content);
                        setIsEditing(true);
                      }}
                      className="w-full px-3.5 py-2 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 transition"
                    >
                      <Pencil className="w-4 h-4" />
                      Edit post
                    </button>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        handleDelete();
                      }}
                      disabled={deleting}
                      className="w-full px-3.5 py-2 text-left text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2.5 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete post
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {isEditing ? (
          <div className="mb-3 space-y-2.5">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={3}
              maxLength={2000}
              className="ch-input resize-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setIsEditing(false)}
                className="ch-btn-outline py-1.5 px-3 text-xs"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={saving}
                className="ch-btn-primary py-1.5 px-3 text-xs"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Save
              </button>
            </div>
          </div>
        ) : (
          post.content && (
            <div
              onClick={() => !showFullContent && navigate(`/post/${post._id}`)}
              className={`text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words mb-3 ${
                !showFullContent ? 'cursor-pointer' : ''
              }`}
            >
              {renderContentWithTags(post.content)}
            </div>
          )
        )}

        {mediaUrl && (
          <Link to={`/post/${post._id}`} className="block mb-3 overflow-hidden rounded-xl border border-slate-100 dark:border-surface-darkBorder">
            <img
              src={mediaUrl}
              alt="Post media"
              loading="lazy"
              className="w-full max-h-[480px] object-cover hover:scale-[1.01] transition duration-300"
            />
          </Link>
        )}

        <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-surface-darkBorder">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={handleToggleLike}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-medium transition ${
                isLiked
                  ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-rose-600'
              }`}
              aria-label={isLiked ? 'Unlike post' : 'Like post'}
            >
              <Heart
                className={`w-[18px] h-[18px] ${isLiked ? 'fill-current' : ''} ${
                  likeAnimating ? 'animate-heart-pop' : ''
                }`}
              />
              <span>{formatCount(likesCount)}</span>
            </button>

            <Link
              to={`/post/${post._id}`}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand-600 dark:hover:text-brand-400 transition"
            >
              <MessageCircle className="w-[18px] h-[18px]" />
              <span>{formatCount(post.commentsCount)}</span>
            </Link>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand-600 dark:hover:text-brand-400 transition"
              aria-label="Share post"
            >
              <Share2 className="w-[18px] h-[18px]" />
            </button>
          </div>

          {likesCount > 0 && (
            <button
              onClick={() => setLikesModalOpen(true)}
              className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition"
            >
              View likes
            </button>
          )}
        </div>
      </article>

      <LikesModal
        postId={likesModalOpen ? post._id : null}
        onClose={() => setLikesModalOpen(false)}
      />
    </>
  );
};
