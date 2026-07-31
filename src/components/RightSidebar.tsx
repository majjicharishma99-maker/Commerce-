import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User } from '../types';
import { UserPlus, UserCheck, TrendingUp, Sparkles } from 'lucide-react';

interface RightSidebarProps {
  onNavigate: (page: string) => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({ onNavigate, showToast }) => {
  const { user: currentUser, token, refreshUser } = useAuth();
  const [suggestedUsers, setSuggestedUsers] = useState<User[]>([]);
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchSuggested = async () => {
      try {
        const res = await fetch('/api/search?q=a');
        if (res.ok) {
          const data = await res.json();
          const list: User[] = (data.users || []).filter((u: User) => u._id !== currentUser?._id);
          setSuggestedUsers(list.slice(0, 3));
        }
      } catch (err) {
        // silent catch
      }
    };

    fetchSuggested();
  }, [currentUser]);

  const handleToggleFollow = async (targetUserId: string, targetUsername: string) => {
    if (!token) {
      showToast('error', 'Please log in to follow users.');
      return;
    }

    try {
      const res = await fetch(`/api/users/${targetUserId}/follow`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setFollowingMap((prev) => ({ ...prev, [targetUserId]: data.isFollowing }));
        showToast('success', data.isFollowing ? `Followed @${targetUsername}` : `Unfollowed @${targetUsername}`);
        refreshUser();
      }
    } catch (err) {
      showToast('error', 'Failed to update follow status');
    }
  };

  const trendingTopics = [
    { tag: '#CleanArchitecture', category: 'Technology · Trending', posts: '2,431 posts' },
    { tag: '#Minimalism2026', category: 'Design · Trending', posts: '1,890 posts' },
    { tag: '#NodeJSEverywhere', category: 'Backend · Trending', posts: '943 posts' },
    { tag: '#React19', category: 'Frontend · Trending', posts: '1,204 posts' },
  ];

  return (
    <aside className="hidden lg:flex w-80 shrink-0 flex-col gap-6 p-4">
      {/* Suggested for You Widget */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Suggested for you
          </h3>
          <Sparkles className="w-4 h-4 text-indigo-500" />
        </div>

        <div className="space-y-3.5">
          {suggestedUsers.length === 0 ? (
            <div className="text-xs text-slate-400">Finding recommendations...</div>
          ) : (
            suggestedUsers.map((u) => {
              const isFollowing = followingMap[u._id] ?? currentUser?.following?.includes(u._id);

              return (
                <div key={u._id} className="flex items-center justify-between gap-3">
                  <div
                    onClick={() => onNavigate(`user/${u._id}`)}
                    className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0"
                  >
                    <img
                      src={u.profileImage}
                      alt={u.username}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div className="truncate">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 truncate">
                        @{u.username}
                      </h4>
                      <p className="text-[10px] text-slate-400 truncate">{u.bio || 'New to Nexus'}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleFollow(u._id, u.username)}
                    className={`text-xs font-bold transition-colors shrink-0 ${
                      isFollowing
                        ? 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                        : 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-700'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Trending Topics Widget */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Trending Topics
          </h3>
          <TrendingUp className="w-4 h-4 text-indigo-500" />
        </div>

        <div className="space-y-3.5">
          {trendingTopics.map((item, idx) => (
            <div
              key={idx}
              onClick={() => onNavigate(`search?q=${encodeURIComponent(item.tag)}`)}
              className="group cursor-pointer space-y-0.5"
            >
              <div className="text-[10px] text-slate-400">{item.category}</div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {item.tag}
              </div>
              <div className="text-[10px] text-slate-400">{item.posts}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Links */}
      <div className="flex flex-wrap gap-2 text-[10px] text-slate-400 font-medium px-2">
        <a href="#" className="hover:underline">Terms of Service</a>
        <span>·</span>
        <a href="#" className="hover:underline">Privacy Policy</a>
        <span>·</span>
        <a href="#" className="hover:underline">Cookie Policy</a>
        <span>·</span>
        <a href="#" className="hover:underline">Accessibility</a>
        <span>·</span>
        <a href="#" className="hover:underline">Ads info</a>
        <div className="w-full mt-1 text-slate-400/80">© 2026 Nexus Platform</div>
      </div>
    </aside>
  );
};
