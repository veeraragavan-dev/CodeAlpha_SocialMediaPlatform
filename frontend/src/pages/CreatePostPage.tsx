import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, Link2, Loader2, Send, X } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { Avatar } from '../components/Avatar';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/format';

export const CreatePostPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be smaller than 5MB.', 'error');
      return;
    }
    setImageFile(file);
    setImageUrl('');
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setPreviewUrl('');
    setImageUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageFile && !imageUrl.trim()) {
      showToast('Please write something or attach an image.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      let createdId = '';
      if (imageFile) {
        const formData = new FormData();
        formData.append('content', content.trim());
        formData.append('image', imageFile);
        const { data } = await api.post('/posts', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        createdId = data.post?._id || '';
      } else {
        const { data } = await api.post('/posts', {
          content: content.trim(),
          imageUrl: imageUrl.trim(),
        });
        createdId = data.post?._id || '';
      }

      showToast('Your post is live!', 'success');
      navigate(createdId ? `/post/${createdId}` : '/feed');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to publish post.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const activePreview = previewUrl || imageUrl.trim();

  return (
    <MainLayout>
      <div className="space-y-5">
        <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
          Create Post
        </h1>

        <form onSubmit={handleSubmit} className="ch-card p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3">
            <Avatar src={user?.avatarUrl} name={user?.fullName || 'User'} size="md" />
            <div className="flex-1 space-y-1">
              <p className="font-semibold text-sm text-slate-900 dark:text-white">
                {user?.fullName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">@{user?.username}</p>
            </div>
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={2000}
            rows={5}
            placeholder="What's on your mind? Use #hashtags to help others discover your post..."
            className="ch-input resize-none text-[15px] leading-relaxed"
          />

          {showUrlInput && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Paste image URL
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => {
                  setImageFile(null);
                  setPreviewUrl('');
                  setImageUrl(e.target.value);
                }}
                placeholder="https://images.unsplash.com/..."
                className="ch-input text-sm"
              />
            </div>
          )}

          {activePreview && (
            <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-surface-darkBorder">
              <img
                src={activePreview}
                alt="Post preview"
                className="w-full max-h-[380px] object-cover"
              />
              <button
                type="button"
                onClick={clearImage}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-900/75 hover:bg-slate-900 text-white flex items-center justify-center transition"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-surface-darkBorder">
            <div className="flex items-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 transition">
                <ImagePlus className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                Upload photo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
              <button
                type="button"
                onClick={() => setShowUrlInput((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
              >
                <Link2 className="w-4 h-4" />
                Image URL
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">{content.length}/2000</span>
              <button type="submit" disabled={submitting} className="ch-btn-primary">
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {submitting ? 'Publishing...' : 'Publish'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </MainLayout>
  );
};
