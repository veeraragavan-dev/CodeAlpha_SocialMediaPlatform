import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Loader2, MessageCircle, Send, Trash2, FileQuestion } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { PostCard } from '../components/PostCard';
import { PostSkeleton } from '../components/Skeleton';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError, formatRelativeTime } from '../utils/format';
import type { Comment, Post } from '../types';

export const PostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setNotFound(false);
    try {
      const [postRes, commentsRes] = await Promise.all([
        api.get(`/posts/${id}`),
        api.get(`/comments/post/${id}`),
      ]);
      setPost(postRes.data.post);
      setComments(commentsRes.data.comments || []);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!commentText.trim()) return;

    setSubmitting(true);
    try {
      const { data } = await api.post(`/comments/post/${post._id}`, {
        content: commentText.trim(),
      });
      setComments((prev) => [data.comment, ...prev]);
      setPost((prev) => (prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : prev));
      setCommentText('');
      showToast('Comment added.', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Could not add comment.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      setPost((prev) =>
        prev ? { ...prev, commentsCount: Math.max(0, prev.commentsCount - 1) } : prev
      );
      showToast('Comment deleted.', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Could not delete comment.'), 'error');
    }
  };

  return (
    <MainLayout>
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">Post</h1>
        </div>

        {loading ? (
          <PostSkeleton />
        ) : notFound || !post ? (
          <EmptyState
            icon={FileQuestion}
            title="Post not found"
            description="This post may have been deleted or the link is invalid."
            action={
              <Link to="/feed" className="ch-btn-primary">
                Back to Feed
              </Link>
            }
          />
        ) : (
          <>
            <PostCard
              post={post}
              showFullContent
              onUpdated={(updated) => setPost(updated)}
              onDeleted={() => navigate('/feed')}
            />

            {/* Comment composer */}
            <div className="ch-card p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900 dark:text-white">
                <MessageCircle className="w-4 h-4 text-brand-500" />
                Comments ({comments.length})
              </div>

              {isAuthenticated && user ? (
                <form onSubmit={handleAddComment} className="flex items-start gap-3">
                  <Avatar src={user.avatarUrl} name={user.fullName} size="sm" />
                  <div className="flex-1 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      maxLength={1000}
                      placeholder="Write a comment..."
                      className="ch-input flex-1"
                    />
                    <button
                      type="submit"
                      disabled={submitting || !commentText.trim()}
                      className="ch-btn-primary shrink-0"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      Reply
                    </button>
                  </div>
                </form>
              ) : (
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 text-sm text-slate-600 dark:text-slate-300 flex items-center justify-between gap-3">
                  <span>Sign in to join the conversation.</span>
                  <Link to="/login" className="ch-btn-primary py-1.5 px-3 text-xs">
                    Sign In
                  </Link>
                </div>
              )}

              <div className="divide-y divide-slate-100 dark:divide-surface-darkBorder pt-1">
                {comments.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    No comments yet. Be the first to share your thoughts!
                  </p>
                ) : (
                  comments.map((comment) => {
                    const isCommentOwner = user?._id === comment.author._id;
                    return (
                      <div key={comment._id} className="py-3.5 flex items-start gap-3">
                        <Link to={`/profile/${comment.author.username}`}>
                          <Avatar
                            src={comment.author.avatarUrl}
                            name={comment.author.fullName}
                            size="sm"
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Link
                                to={`/profile/${comment.author.username}`}
                                className="font-semibold text-sm text-slate-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400 transition"
                              >
                                {comment.author.fullName}
                              </Link>
                              {comment.author.isVerified && (
                                <BadgeCheck className="w-3.5 h-3.5 text-brand-500" />
                              )}
                              <span className="text-xs text-slate-400">
                                @{comment.author.username} · {formatRelativeTime(comment.createdAt)}
                              </span>
                            </div>

                            {isCommentOwner && (
                              <button
                                onClick={() => handleDeleteComment(comment._id)}
                                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                                aria-label="Delete comment"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 whitespace-pre-wrap break-words">
                            {comment.content}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
};
