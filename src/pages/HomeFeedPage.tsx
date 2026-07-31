import React, { useState, useEffect } from 'react';
import { Post } from '../types';
import { PostCard } from '../components/PostCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { PlusSquare, Sparkles, RefreshCw } from 'lucide-react';

interface HomeFeedPageProps {
  onNavigate: (page: string) => void;
  onOpenCreatePost: () => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const HomeFeedPage: React.FC<HomeFeedPageProps> = ({
  onNavigate,
  onOpenCreatePost,
  showToast,
}) => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/posts');
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } catch (err) {
      console.error('Failed to load feed:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Create Post Prompt Banner */}
      {user && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <img
            src={user.profileImage}
            alt={user.username}
            className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <button
            onClick={onOpenCreatePost}
            className="flex-1 text-left px-4 py-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-sm hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-colors flex items-center justify-between"
          >
            <span>What's on your mind, @{user.username}?</span>
            <PlusSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </button>
        </div>
      )}

      {/* Header & Refresh */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Home Feed</h2>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="p-2 text-xs font-semibold rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-indigo-600' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Feed Posts List */}
      {loading ? (
        <div className="py-12 flex justify-center">
          <LoadingSpinner label="Loading social feed..." />
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">
            No posts found in the feed yet!
          </p>
          <button
            onClick={onOpenCreatePost}
            className="px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
          >
            Create the first post
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onNavigate={onNavigate}
              onPostUpdated={fetchPosts}
              showToast={showToast}
            />
          ))}
        </div>
      )}
    </div>
  );
};
