import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Home, User, PlusSquare, Search, Bell, LogOut, LogIn, UserPlus } from 'lucide-react';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  onOpenCreatePost: () => void;
  onOpenNotifications: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  onOpenCreatePost,
  onOpenNotifications,
}) => {
  const { user, logout } = useAuth();

  const navItems = [
    { id: 'feed', label: 'Home Feed', icon: Home, requireAuth: false },
    { id: 'search', label: 'Search', icon: Search, requireAuth: false },
    { id: 'create', label: 'Create Post', icon: PlusSquare, requireAuth: true, action: onOpenCreatePost },
    { id: 'notifications', label: 'Notifications', icon: Bell, requireAuth: true, action: onOpenNotifications },
    { id: 'profile', label: 'My Profile', icon: User, requireAuth: true },
  ];

  return (
    <aside className="w-full md:w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between transition-colors">
      <div className="space-y-6">
        {/* User Mini Card */}
        {user ? (
          <div 
            onClick={() => onNavigate('profile')} 
            className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <img
              src={user.profileImage}
              alt={user.username}
              className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500/30 shrink-0"
            />
            <div className="overflow-hidden">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 truncate text-sm">
                @{user.username}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user.followers?.length || 0} Followers
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-center space-y-3">
            <p className="text-xs font-medium text-indigo-900 dark:text-indigo-200">
              Join the Nexus social community today!
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => onNavigate('login')}
                className="flex-1 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
              >
                Login
              </button>
              <button
                onClick={() => onNavigate('register')}
                className="flex-1 py-1.5 text-xs font-semibold rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
              >
                Register
              </button>
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            if (item.requireAuth && !user) return null;

            const Icon = item.icon;
            const isActive = activePage === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.action) {
                    item.action();
                  } else {
                    onNavigate(item.id);
                  }
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-200/50 dark:border-indigo-800/50'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Auth Actions Bottom */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        {user ? (
          <button
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        ) : (
          <div className="space-y-1">
            <button
              onClick={() => onNavigate('login')}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <LogIn className="w-5 h-5" />
              <span>Log In</span>
            </button>
            <button
              onClick={() => onNavigate('register')}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <UserPlus className="w-5 h-5" />
              <span>Create Account</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
