export interface NotificationPrefs {
  likes: boolean;
  comments: boolean;
  follows: boolean;
}

export interface User {
  _id: string;
  username: string;
  email?: string;
  fullName: string;
  bio: string;
  location: string;
  website: string;
  avatarUrl: string;
  coverUrl: string;
  isVerified: boolean;
  followersCount: number;
  followingCount: number;
  postsCount?: number;
  isFollowing?: boolean;
  isOwnProfile?: boolean;
  themePreference?: 'light' | 'dark' | 'system';
  notificationPrefs?: NotificationPrefs;
  createdAt: string;
  updatedAt?: string;
}

export interface PostAuthor {
  _id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  isVerified: boolean;
}

export interface Post {
  _id: string;
  author: PostAuthor;
  content: string;
  imageUrl: string;
  tags: string[];
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  post: string;
  author: PostAuthor;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType = 'like' | 'comment' | 'follow';

export interface NotificationItem {
  _id: string;
  recipient: string;
  sender: PostAuthor;
  type: NotificationType;
  post?: {
    _id: string;
    content: string;
    imageUrl?: string;
  } | null;
  comment?: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface TrendingTag {
  tag: string;
  count: number;
}
