import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Compass,
  Search,
  Bell,
  PlusSquare,
  User as UserIcon,
  Settings,
  Sun,
  Moon,
  LogOut,
  LogIn,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { Avatar } from '../components/Avatar';
import { RightSidebar } from '../components/RightSidebar';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';

interface MainLayoutProps {
  children: React.ReactNode;
  hideRightSidebar?: boolean;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children, hideRightSidebar = false }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const navItems = [
    { to: '/feed', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/search', label: 'Search', icon: Search },
    ...(isAuthenticated
      ? [
          { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
          { to: '/create', label: 'Create', icon: PlusSquare },
          { to: `/profile/${user?.username}`, label: 'Profile', icon: UserIcon },
          { to: '/settings', label: 'Settings', icon: Settings },
        ]
      : []),
  ];

  const mobileNavItems = [
    { to: '/feed', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: isAuthenticated ? '/create' : '/login', label: 'Post', icon: PlusSquare },
    {
      to: isAuthenticated ? '/notifications' : '/search',
      label: isAuthenticated ? 'Alerts' : 'Search',
      icon: isAuthenticated ? Bell : Search,
      badge: isAuthenticated ? unreadCount : 0,
    },
    {
      to: isAuthenticated ? `/profile/${user?.username}` : '/register',
      label: 'Profile',
      icon: UserIcon,
    },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-surface-canvas dark:bg-surface-darkCanvas">
      {/* Mobile sticky top bar */}
      <header className="md:hidden sticky top-0 z-30 bg-white/85 dark:bg-surface-dark/85 backdrop-blur-md border-b border-slate-200/80 dark:border-surface-darkBorder px-4 h-14 flex items-center justify-between">
        <Link to={isAuthenticated ? '/feed' : '/'}>
          <Logo />
        </Link>
        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          {isAuthenticated && (
            <Link
              to="/settings"
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Settings"
            >
              <Settings className="w-5 h-5" />
            </Link>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-6 py-4 md:py-6 pb-24 md:pb-10">
        {/* Desktop left sidebar */}
        <aside className="hidden md:flex flex-col justify-between w-20 xl:w-64 shrink-0 sticky top-6 self-start h-[calc(100vh-3rem)]">
          <div className="space-y-6">
            <Link to={isAuthenticated ? '/feed' : '/'} className="inline-flex px-2">
              <div className="xl:hidden">
                <Logo compact />
              </div>
              <div className="hidden xl:block">
                <Logo />
              </div>
            </Link>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/feed'}
                    className={({ isActive }) =>
                      `flex items-center justify-center xl:justify-start gap-3.5 px-3 py-2.5 rounded-xl font-medium text-sm transition relative ${
                        isActive
                          ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-semibold'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                      }`
                    }
                  >
                    <div className="relative">
                      <Icon className="w-5 h-5 shrink-0" />
                      {item.badge && item.badge > 0 ? (
                        <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
                          {item.badge > 99 ? '99+' : item.badge}
                        </span>
                      ) : null}
                    </div>
                    <span className="hidden xl:inline">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            {isAuthenticated ? (
              <Link to="/create" className="hidden xl:flex ch-btn-primary w-full">
                <PlusSquare className="w-4 h-4" />
                New Post
              </Link>
            ) : (
              <div className="hidden xl:flex flex-col gap-2 pt-2">
                <Link to="/login" className="ch-btn-primary w-full">
                  <LogIn className="w-4 h-4" />
                  Sign In
                </Link>
                <Link to="/register" className="ch-btn-outline w-full">
                  Create Account
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-200/80 dark:border-surface-darkBorder">
            <button
              onClick={toggleTheme}
              className="w-full flex items-center justify-center xl:justify-start gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 shrink-0 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5 shrink-0" />
              )}
              <span className="hidden xl:inline">
                {theme === 'dark' ? 'Light mode' : 'Dark mode'}
              </span>
            </button>

            {isAuthenticated && user && (
              <div className="flex items-center justify-between gap-2 px-2 py-2 rounded-xl hover:bg-slate-100/80 dark:hover:bg-slate-800/60 transition">
                <Link
                  to={`/profile/${user.username}`}
                  className="flex items-center gap-2.5 min-w-0 flex-1 justify-center xl:justify-start"
                >
                  <Avatar src={user.avatarUrl} name={user.fullName} size="sm" />
                  <div className="hidden xl:block min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {user.fullName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      @{user.username}
                    </p>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="hidden xl:flex p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Main center content */}
        <main className="flex-1 min-w-0 max-w-2xl mx-auto w-full">{children}</main>

        {/* Desktop right sidebar */}
        {!hideRightSidebar && <RightSidebar />}
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-surface-dark/95 backdrop-blur-md border-t border-slate-200/80 dark:border-surface-darkBorder px-2 h-16 flex items-center justify-around">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-medium transition ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1 -right-1.5 min-w-[16px] h-[16px] rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center px-1">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                ) : null}
              </div>
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};
