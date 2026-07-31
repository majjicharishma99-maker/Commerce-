import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Post } from '../types';
import { PostCard } from '../components/PostCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Edit3, Calendar, Users, Grid, Heart } from 'lucide-react';

interface ProfilePageProps {
  onNavigate: (page: string) => void;
  onOpenEditProfile: () => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  onNavigate,
  onOpenEditProfile,
  showToast,
}) => {
  const { user, token } = useAuth();
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserPosts = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/users/${user._id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        setUserPosts(data.posts || []);
      }
    } catch (err) {
      console.error('Failed to load profile posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserPosts();
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
        <p className="text-slate-600 dark:text-slate-300 font-medium">
          Please log in to view your profile.
        </p>
        <button
          onClick={() => onNavigate('login')}
          className="px-6 py-2.5 bg-indigo-600 text-white font-semibold text-xs rounded-xl hover:bg-indigo-700"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Profile Card Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
        {/* Decorative banner background */}
        <div className="h-28 -mx-6 -mt-6 sm:-mx-8 sm:-mt-8 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80" />

        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-12 mb-4">
          <img
            src={user.profileImage}
            alt={user.username}
            className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-slate-900 shadow-md bg-white shrink-0"
          />
          <button
            onClick={onOpenEditProfile}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-200/60 dark:border-slate-700/60"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit Profile
          </button>
        </div>

        {/* User Info */}
        <div className="space-y-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              @{user.username}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{user.bio}</p>

          {/* Stats Bar */}
          <div className="flex items-center gap-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <Grid className="w-4 h-4 text-indigo-500" />
              <span className="font-bold text-slate-900 dark:text-slate-100">{userPosts.length}</span> Posts
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-purple-500" />
              <span className="font-bold text-slate-900 dark:text-slate-100">{user.followers?.length || 0}</span> Followers
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-pink-500" />
              <span className="font-bold text-slate-900 dark:text-slate-100">{user.following?.length || 0}</span> Following
            </div>
          </div>
        </div>
      </div>

      {/* User Posts List */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 px-1 flex items-center gap-2">
          <Grid className="w-4 h-4 text-indigo-500" /> My Posts
        </h3>

        {loading ? (
          <div className="py-8 flex justify-center">
            <LoadingSpinner label="Loading posts..." />
          </div>
        ) : userPosts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center border border-slate-200 dark:border-slate-800">
            <p className="text-sm text-slate-500">You haven't published any posts yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {userPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onNavigate={onNavigate}
                onPostUpdated={fetchUserPosts}
                showToast={showToast}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
