import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  MessageSquare,
  BellRing,
  Users,
  ShieldCheck,
  Sun,
  Moon,
  Heart,
  Sparkles,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, isLoading } = useAuth();

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/feed" replace />;
  }

  return (
    <div className="min-h-screen bg-surface-canvas dark:bg-surface-darkCanvas text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-surface-darkCanvas/80 backdrop-blur-md border-b border-slate-200/70 dark:border-surface-darkBorder">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link to="/explore" className="hidden sm:inline-flex text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-3 py-2 transition">
              Explore
            </Link>
            <Link to="/login" className="ch-btn-outline py-2 px-4">
              Sign In
            </Link>
            <Link to="/register" className="ch-btn-primary py-2 px-4">
              Join Free
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 md:pt-24 md:pb-28">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight text-slate-900 dark:text-white">
                Share ideas, build real connections, stay in the loop.
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
                ConnectHub is a focused social platform for sharing updates, discovering creators,
                and having meaningful conversations—with real-time notifications and a distraction-free feed.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/register" className="ch-btn-primary px-6 py-3 text-base">
                  Create your account
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/explore" className="ch-btn-outline px-6 py-3 text-base">
                  Browse community
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-sm text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  JWT &amp; bcrypt secured
                </span>
                <span className="flex items-center gap-1.5">
                  <BellRing className="w-4 h-4 text-brand-500" />
                  Real-time Socket.io alerts
                </span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Light &amp; Dark modes
                </span>
              </div>
            </div>

            {/* Product preview card */}
            <div className="lg:col-span-5">
              <div className="ch-card p-5 shadow-xl shadow-slate-900/5 dark:shadow-black/30 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 font-display font-bold flex items-center justify-center">
                    VR
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white">Veeraragavan</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">@veeraragavan · just now</p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  Just launched the new ConnectHub workspace with live likes, threaded comments,
                  image uploads, and instant Socket.io notifications. What feature should we ship next?
                </p>
                <div className="rounded-xl overflow-hidden border border-slate-100 dark:border-surface-darkBorder bg-slate-100 dark:bg-slate-800/80 p-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Live Architecture</p>
                    <p className="font-display font-bold text-slate-900 dark:text-white mt-0.5">
                      React · Express · MongoDB
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center gap-4 pt-2 border-t border-slate-100 dark:border-surface-darkBorder text-sm text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 text-rose-500 font-medium">
                    <Heart className="w-4 h-4 fill-current" /> 128
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <MessageSquare className="w-4 h-4" /> 24 comments
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-slate-200/80 dark:border-surface-darkBorder bg-white dark:bg-surface-dark py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display font-bold text-3xl text-slate-900 dark:text-white mb-3">
                Everything a modern social platform needs
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                Engineered end-to-end with a clean REST API, MongoDB relational models, secure authentication, and a responsive interface.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  icon: Users,
                  title: 'Profiles & Follow Graph',
                  desc: 'Customize your bio, cover image, avatar, and location. Follow creators and explore followers and following lists cleanly.',
                },
                {
                  icon: MessageSquare,
                  title: 'Rich Posts & Comments',
                  desc: 'Share text or photo posts with hashtag discovery, edit or delete your own posts, and join focused discussions.',
                },
                {
                  icon: BellRing,
                  title: 'Real-Time Notifications',
                  desc: 'Get instant alerts powered by Socket.io whenever someone likes, comments on your posts, or follows you.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-2xl border border-slate-200/80 dark:border-surface-darkBorder p-6 bg-surface-canvas/50 dark:bg-surface-darkCanvas/40"
                  >
                    <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white mb-2">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 dark:border-surface-darkBorder py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
          <Logo />
          <p>CodeAlpha December Batch Internship · Task 2 · Built by Veeraragavan</p>
        </div>
      </footer>
    </div>
  );
};
