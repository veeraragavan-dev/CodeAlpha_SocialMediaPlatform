# ConnectHub — Modern Social Media Platform

**CodeAlpha Internship – December Batch | Task 2 – Social Media Platform**  
**Author:** Veeraragavan (`@veeraragavan-dev`)

ConnectHub is a full-stack social networking web application designed with a clean, responsive UI inspired by Threads, Instagram, and LinkedIn. It connects a React + TypeScript + Tailwind CSS frontend with a Node.js + Express + MongoDB + Socket.io backend.

---

## Features

- **Authentication & Security:** JWT authentication, bcrypt password hashing, protected routes, input validation, Helmet headers, CORS controls, and API rate limiting.
- **User Profiles:** Profile picture & cover image upload (Multer) or URL, bio, location, website, verified badge, follower/following counts, and profile editing.
- **Posts & Media:** Create text/photo posts with `#hashtag` extraction, edit/delete own posts, chronological feed with **For You** and **Following** tabs, and Load More pagination.
- **Likes & Comments:** Optimistic like/unlike toggle with duplicate-prevention (`$addToSet`/`$pull`), "View likes" modal, add comments, and delete own comments.
- **Follow System:** Follow/unfollow users, prevent self-following, real-time count updates, and dedicated Followers / Following pages.
- **Search & Explore:** Debounced search for users and posts, hashtag filtering, trending topics, and community discovery.
- **Real-Time Notifications:** Socket.io-powered instant alerts for likes, comments, and follows, plus unread badges and mark-as-read controls.
- **Themes & Responsiveness:** Dark/light mode toggle with persistence, skeleton loading states, empty states, toast feedback, and mobile bottom navigation.

---

## Technologies Used

### Frontend
- React 18 & TypeScript
- Vite
- Tailwind CSS
- React Router DOM v6
- Lucide React icons
- Axios
- Socket.io Client

### Backend
- Node.js & Express.js
- MongoDB & Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Socket.io
- Multer (image upload handling)
- express-validator, helmet, cors, morgan, express-rate-limit

---

## Screenshots

> Add live screenshots of your deployed application here:
- Landing Page (Light / Dark)
- Home Feed & Post Composer
- User Profile & Edit Profile
- Notifications & Explore

---

## Project Folder Structure

```text
Task-2-ConnectHub/
  frontend/
    src/
      components/
      context/
      hooks/
      layouts/
      pages/
      services/
      types/
      utils/
    public/
    vercel.json
    package.json
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
      sockets/
      utils/
    uploads/
    package.json
  .env.example
  .gitignore
  README.md
```

---

## Installation & Local Setup

### Prerequisites
- Node.js 18+
- MongoDB (local instance or MongoDB Atlas cluster)

### 1. Backend Setup

```bash
cd Task-2-ConnectHub/backend
npm install
cp .env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET
npm run dev
```

Optional: populate sample users, posts, and comments into your fresh MongoDB database:
```bash
npm run seed
```

### 2. Frontend Setup

```bash
cd Task-2-ConnectHub/frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173` and proxies `/api`, `/uploads`, and `/socket.io` to `http://localhost:5000`.

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Example |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment | `development` / `production` |
| `PORT` | Backend server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for signing JWTs | Strong random string |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated | `http://localhost:5173` |
| `MAX_FILE_SIZE_BYTES` | Max upload size in bytes | `5242880` (5MB) |

### Frontend (`frontend/.env`)
| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for REST API | `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Backend origin for Socket.io | `http://localhost:5000` |

---

## API Overview

| Group | Method | Endpoint | Auth | Description |
| --- | --- | --- | --- | --- |
| Health | `GET` | `/api/health` | Public | Server & DB status check |
| Auth | `POST` | `/api/auth/register` | Public | Register a new user |
| Auth | `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| Auth | `POST` | `/api/auth/logout` | Public | Stateless logout acknowledgment |
| Auth | `GET` | `/api/auth/me` | Required | Current authenticated user |
| Auth | `PUT` | `/api/auth/password` | Required | Change account password |
| Users | `GET` | `/api/users/suggested` | Required | Suggested users to follow |
| Users | `GET` | `/api/users/search?q=` | Optional | Search users |
| Users | `GET` | `/api/users/explore` | Optional | Browse community users |
| Users | `GET` | `/api/users/:username` | Optional | Get user profile |
| Users | `PUT` | `/api/users/profile` | Required | Update profile & preferences |
| Users | `POST` | `/api/users/upload-media` | Required | Upload avatar or cover image |
| Users | `POST` | `/api/users/:id/follow` | Required | Follow / unfollow toggle |
| Users | `GET` | `/api/users/:username/followers` | Optional | Followers list |
| Users | `GET` | `/api/users/:username/following` | Optional | Following list |
| Posts | `GET` | `/api/posts` | Optional | Paginated feed (`mode`, `tag`, `q`) |
| Posts | `GET` | `/api/posts/explore` | Optional | Recent community posts |
| Posts | `GET` | `/api/posts/trending/tags` | Public | Top hashtag counts |
| Posts | `GET` | `/api/posts/user/:username` | Optional | Posts by username |
| Posts | `GET` | `/api/posts/:id` | Optional | Single post details |
| Posts | `GET` | `/api/posts/:id/likes` | Optional | Users who liked post |
| Posts | `POST` | `/api/posts` | Required | Create post (text / image) |
| Posts | `PUT` | `/api/posts/:id` | Required | Edit own post |
| Posts | `DELETE` | `/api/posts/:id` | Required | Delete own post |
| Posts | `POST` | `/api/posts/:id/like` | Required | Like / unlike toggle |
| Comments | `GET` | `/api/comments/post/:postId` | Public | List comments for a post |
| Comments | `POST` | `/api/comments/post/:postId` | Required | Add comment |
| Comments | `DELETE` | `/api/comments/:id` | Required | Delete own comment |
| Notifications | `GET` | `/api/notifications` | Required | User notifications + unread count |
| Notifications | `PATCH` | `/api/notifications/:id/read` | Required | Mark notification as read |
| Notifications | `PATCH` | `/api/notifications/read-all` | Required | Mark all notifications as read |
| Notifications | `DELETE` | `/api/notifications/:id` | Required | Delete notification |

---

## Deployment Guide

### 1. Database — MongoDB Atlas
1. Create a free cluster on MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0` for Render or your specific IP).
3. Copy the connection string into `MONGODB_URI`.

### 2. Backend — Render
1. Create a new **Web Service** pointing to `veeraragavan-dev/codealpha_tasks`.
2. Set **Root Directory** to `Task-2-ConnectHub/backend`.
3. **Build Command:** `npm install`
4. **Start Command:** `npm start`
5. Add environment variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=<your-vercel-url>`.
6. Verify health endpoint at `<your-render-url>/api/health`.

> **Note:** Render's free filesystem is ephemeral for local `uploads/`. For persistent image storage in production, configure an object storage provider (e.g. Cloudinary/S3) or paste image URLs.

### 3. Frontend — Vercel
1. Import `veeraragavan-dev/codealpha_tasks` in Vercel.
2. Set **Root Directory** to `Task-2-ConnectHub/frontend`.
3. Framework preset: **Vite** (`npm run build`, output `dist`).
4. Add environment variables:
   - `VITE_API_URL=<your-render-url>/api`
   - `VITE_SOCKET_URL=<your-render-url>`
5. `vercel.json` is already included for SPA route rewrites.

---

## Author

- **Name:** Veeraragavan
- **GitHub:** [veeraragavan-dev](https://github.com/veeraragavan-dev)
- **Program:** CodeAlpha December Batch Internship — Task 2 (Social Media Platform)
