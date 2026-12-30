import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Link as LinkIcon,
  Calendar,
  BadgeCheck,
  Pencil,
  Loader2,
  FileText,
  UserX,
} from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { PostSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError, formatCount, formatFullDate, resolveMediaUrl } from '../utils/format';
import type { Post, User } from '../types';

export const ProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser, isAuthenticated, updateUserLocal } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!username) return;
    setLoading(true);
    setNotFound(false);
    try {
      const [profileRes, postsRes] = await Promise.all([
        api.get(`/users/${username}`),
        api.get(`/posts/user/${username}`),
      ]);
      setProfile(profileRes.data.user);
      setPosts(postsRes.data.posts || []);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleToggleFollow = async () => {
    if (!profile) return;
    if (!isAuthenticated) {
      showToast('Please log in to follow users.', 'info');
      navigate('/login');
      return;
    }

    setFollowLoading(true);
    try {
      const { data } = await api.post(`/users/${profile._id}/follow`);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              isFollowing: data.isFollowing,
              followersCount: data.followersCount,
            }
          : prev
      );
      if (currentUser) {
        updateUserLocal({
          followingCount: Math.max(0, currentUser.followingCount + (data.isFollowing ? 1 : -1)),
        });
      }
      showToast(data.message, 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Could not update follow status.'), 'error');
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-4">
          <div className="ch-card overflow-hidden animate-pulse">
            <div className="h-44 bg-slate-200 dark:bg-slate-800" />
            <div className="p-6 space-y-3">
              <div className="h-6 w-48 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-32 rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-4 w-full max-w-md rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
          </div>
          <PostSkeleton />
        </div>
      </MainLayout>
    );
  }

  if (notFound || !profile) {
    return (
      <MainLayout>
        <EmptyState
          icon={UserX}
          title="User not found"
          description={`We couldn't find an account with the username @${username}.`}
          action={
            <Link to="/explore" className="ch-btn-primary">
              Explore users
            </Link>
          }
        />
      </MainLayout>
    );
  }

  const isOwn = currentUser?._id === profile._id;
  const coverUrl = resolveMediaUrl(profile.coverUrl);

  return (
    <MainLayout>
      <div className="space-y-5">
        <div className="ch-card overflow-hidden animate-fade-in">
          {/* Cover image */}
          <div className="h-36 sm:h-48 w-full bg-gradient-to-r from-brand-600 via-sky-500 to-cyan-500 relative overflow-hidden">
            {coverUrl && (
              <img
                src={coverUrl}
                alt={`${profile.fullName}'s cover`}
                className="w-full h-full object-cover"
              />
            )}
          </div>

          <div className="px-5 sm:px-6 pb-6">
            <div className="flex flex-wrap items-end justify-between gap-4 -mt-12 sm:-mt-14 mb-4 relative">
              <div className="rounded-full p-1 bg-white dark:bg-surface-dark shadow-sm">
                <Avatar src={profile.avatarUrl} name={profile.fullName} size="xl" />
              </div>

              <div className="pt-14 sm:pt-0">
                {isOwn ? (
                  <Link to="/profile/edit" className="ch-btn-outline">
                    <Pencil className="w-4 h-4" />
                    Edit Profile
                  </Link>
                ) : (
                  <button
                    onClick={handleToggleFollow}
                    disabled={followLoading}
                    className={
                      profile.isFollowing
                        ? 'ch-btn-outline hover:border-rose-300 hover:text-rose-600 dark:hover:border-rose-800 dark:hover:text-rose-400'
                        : 'ch-btn-primary'
                    }
                  >
                    {followLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {profile.isFollowing ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                    {profile.fullName}
                  </h1>
                  {profile.isVerified && (
                    <BadgeCheck className="w-5 h-5 text-brand-500 shrink-0" />
                  )}
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">@{profile.username}</p>
              </div>

              {profile.bio && (
                <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed max-w-xl whitespace-pre-wrap">
                  {profile.bio}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {profile.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {profile.location}
                  </span>
                )}
                {profile.website && (
                  <a
                    href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    {profile.website.replace(/^https?:\/\//, '')}
                  </a>
                )}
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Joined {formatFullDate(profile.createdAt)}
                </span>
              </div>

              <div className="flex items-center gap-5 pt-2 text-sm">
                <div>
                  <span className="font-display font-bold text-slate-900 dark:text-white">
                    {formatCount(posts.length)}
                  </span>{' '}
                  <span className="text-slate-500 dark:text-slate-400">Posts</span>
                </div>
                <Link
                  to={`/profile/${profile.username}/followers`}
                  className="hover:underline"
                >
                  <span className="font-display font-bold text-slate-900 dark:text-white">
                    {formatCount(profile.followersCount)}
                  </span>{' '}
                  <span className="text-slate-500 dark:text-slate-400">Followers</span>
                </Link>
                <Link
                  to={`/profile/${profile.username}/following`}
                  className="hover:underline"
                >
                  <span className="font-display font-bold text-slate-900 dark:text-white">
                    {formatCount(profile.followingCount)}
                  </span>{' '}
                  <span className="text-slate-500 dark:text-slate-400">Following</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* User posts */}
        <section className="space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900 dark:text-white px-1">
            Posts
          </h2>
          {posts.length === 0 ? (
            <EmptyState
              icon={FileText}
              title={isOwn ? 'You haven’t posted yet' : 'No posts yet'}
              description={
                isOwn
                  ? 'Share your first update with the ConnectHub community.'
                  : `@${profile.username} hasn’t shared any posts yet.`
              }
              action={
                isOwn ? (
                  <Link to="/create" className="ch-btn-primary">
                    Create a post
                  </Link>
                ) : undefined
              }
            />
          ) : (
            posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onUpdated={(u) => setPosts((prev) => prev.map((p) => (p._id === u._id ? u : p)))}
                onDeleted={(id) => setPosts((prev) => prev.filter((p) => p._id !== id))}
              />
            ))
          )}
        </section>
      </div>
    </MainLayout>
  );
};
