import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Post } from '../types';
import { PostCard } from '../components/PostCard';
import { Search, Users, Grid, UserPlus, UserCheck } from 'lucide-react';

interface SearchPageProps {
  initialQuery?: string;
  onNavigate: (page: string) => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({
  initialQuery = '',
  onNavigate,
  showToast,
}) => {
  const { user: currentUser, token, refreshUser } = useAuth();
  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<'users' | 'posts'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

  const performSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setUsers([]);
      setPosts([]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchTerm.trim())}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        setPosts(data.posts || []);
      }
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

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
        showToast('success', data.isFollowing ? `Followed @${targetUsername}` : `Unfollowed @${targetUsername}`);
        refreshUser();
        performSearch(query);
      }
    } catch (err) {
      showToast('error', 'Error toggling follow status');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Search Input Box */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search creators, keywords, or topics..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-12 pr-28 py-3.5 text-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-sm focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-colors"
        >
          Search
        </button>
      </form>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex-1 py-3 text-xs font-bold border-b-2 flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'users'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Users className="w-4 h-4" /> Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('posts')}
          className={`flex-1 py-3 text-xs font-bold border-b-2 flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'posts'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Grid className="w-4 h-4" /> Posts ({posts.length})
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Searching...</div>
      ) : activeTab === 'users' ? (
        users.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            {query ? 'No matching users found.' : 'Enter a search term above to find users.'}
          </div>
        ) : (
          <div className="space-y-3">
            {users.map((u) => {
              const isFollowing = currentUser?.following?.includes(u._id);
              const isSelf = currentUser?._id === u._id;

              return (
                <div
                  key={u._id}
                  className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 shadow-sm hover:border-indigo-500/50 transition-colors"
                >
                  <div
                    onClick={() => onNavigate(`user/${u._id}`)}
                    className="flex items-center gap-3 cursor-pointer flex-1 overflow-hidden"
                  >
                    <img
                      src={u.profileImage}
                      alt={u.username}
                      className="w-11 h-11 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                    />
                    <div className="overflow-hidden">
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                        @{u.username}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{u.bio}</p>
                    </div>
                  </div>

                  {!isSelf && currentUser && (
                    <button
                      onClick={() => handleToggleFollow(u._id, u.username)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 ${
                        isFollowing
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5" /> Following
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" /> Follow
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : posts.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400">
          {query ? 'No matching posts found.' : 'Enter a search term above to find posts.'}
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onNavigate={onNavigate}
              onPostUpdated={() => performSearch(query)}
              showToast={showToast}
            />
          ))}
        </div>
      )}
    </div>
  );
};
