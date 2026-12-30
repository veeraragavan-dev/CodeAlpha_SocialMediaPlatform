import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Loader2, Save } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { Avatar } from '../components/Avatar';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError, resolveMediaUrl } from '../utils/format';

export const EditProfilePage: React.FC = () => {
  const { user, updateUserLocal } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');
  const [website, setWebsite] = useState(user?.website || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [coverUrl, setCoverUrl] = useState(user?.coverUrl || '');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (file: File, type: 'avatar' | 'cover') => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('type', type);

    if (type === 'avatar') setUploadingAvatar(true);
    else setUploadingCover(true);

    try {
      const { data } = await api.post('/users/upload-media', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (type === 'avatar') {
        setAvatarUrl(data.url);
        updateUserLocal({ avatarUrl: data.url });
      } else {
        setCoverUrl(data.url);
        updateUserLocal({ coverUrl: data.url });
      }
      showToast(`${type === 'avatar' ? 'Profile photo' : 'Cover image'} uploaded.`, 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Image upload failed.'), 'error');
    } finally {
      if (type === 'avatar') setUploadingAvatar(false);
      else setUploadingCover(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Full name must be at least 2 characters.', 'error');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', {
        fullName: fullName.trim(),
        bio: bio.trim(),
        location: location.trim(),
        website: website.trim(),
        avatarUrl: avatarUrl.trim(),
        coverUrl: coverUrl.trim(),
      });
      updateUserLocal(data.user);
      showToast('Profile updated successfully.', 'success');
      navigate(`/profile/${data.user.username}`);
    } catch (err) {
      showToast(extractApiError(err, 'Could not update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const resolvedCover = resolveMediaUrl(coverUrl);

  return (
    <MainLayout hideRightSidebar>
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <Link
            to={`/profile/${user?.username}`}
            className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
            Edit Profile
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="ch-card overflow-hidden">
          {/* Cover upload */}
          <div className="h-40 bg-gradient-to-r from-brand-600 via-sky-500 to-cyan-500 relative">
            {resolvedCover && (
              <img src={resolvedCover} alt="Cover preview" className="w-full h-full object-cover" />
            )}
            <label className="absolute bottom-3 right-3 cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-900/90 text-white text-xs font-medium px-3 py-2 backdrop-blur-sm transition">
              {uploadingCover ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
              Change cover
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file, 'cover');
                }}
              />
            </label>
          </div>

          <div className="p-6 space-y-5">
            {/* Avatar upload */}
            <div className="flex items-center gap-4 -mt-14 relative">
              <div className="rounded-full p-1 bg-white dark:bg-surface-dark shadow-sm relative">
                <Avatar src={avatarUrl} name={fullName || user?.fullName || 'U'} size="xl" />
                <label className="absolute bottom-1 right-1 cursor-pointer w-8 h-8 rounded-full bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center shadow-md transition">
                  {uploadingAvatar ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Camera className="w-3.5 h-3.5" />
                  )}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUpload(file, 'avatar');
                    }}
                  />
                </label>
              </div>
              <div className="pt-10">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Profile photo</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Upload JPG, PNG, WEBP, or GIF (max 5MB)
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Full name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={60}
                  className="ch-input"
                  required
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex justify-between">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Bio
                  </label>
                  <span className="text-xs text-slate-400">{bio.length}/240</span>
                </div>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={240}
                  rows={3}
                  placeholder="Tell people a bit about yourself..."
                  className="ch-input resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  maxLength={80}
                  placeholder="Chennai, India"
                  className="ch-input"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Website
                </label>
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  maxLength={160}
                  placeholder="https://yourwebsite.com"
                  className="ch-input"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Avatar image URL (optional)
                </label>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://... or upload above"
                  className="ch-input"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Cover image URL (optional)
                </label>
                <input
                  type="text"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="https://... or upload above"
                  className="ch-input"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-surface-darkBorder">
              <Link to={`/profile/${user?.username}`} className="ch-btn-outline">
                Cancel
              </Link>
              <button type="submit" disabled={saving} className="ch-btn-primary">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </MainLayout>
  );
};
