import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Post } from '../types';
import { PostCard } from '../components/PostCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { UserPlus, UserCheck, Users, Grid, ArrowLeft } from 'lucide-react';

interface UserProfilePageProps {
  userId: string;
  onNavigate: (page: string) => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const UserProfilePage: React.FC<UserProfilePageProps> = ({
  userId,
  onNavigate,
  showToast,
}) => {
  const { user: currentUser, token, refreshUser } = useAuth();
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [followLoading, setFollowLoading] = useState(false);

  const fetchUserProfile = async () => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        setProfileUser(data.user);
        setPosts(data.posts || []);
        const followersArr = data.user.followers || [];
        setFollowersCount(followersArr.length);
        setFollowingCount((data.user.following || []).length);
        
        if (currentUser) {
          setIsFollowing(followersArr.includes(currentUser._id));
        }
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, [userId, currentUser]);

  const handleToggleFollow = async () => {
    if (!token) {
      showToast('error', 'Please log in to follow users.');
      return;
    }

    setFollowLoading(true);
    try {
      const res = await fetch(`/api/users/${userId}/follow`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setIsFollowing(data.isFollowing);
        setFollowersCount(data.followersCount);
        showToast('success', data.isFollowing ? `Now following @${profileUser?.username}` : `Unfollowed @${profileUser?.username}`);
        refreshUser();
      } else {
        const err = await res.json();
        showToast('error', err.message || 'Follow failed');
      }
    } catch (err) {
      showToast('error', 'Network error following user');
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 flex justify-center">
        <LoadingSpinner label="Loading profile..." />
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
        <p className="text-slate-600 dark:text-slate-300 font-medium">User profile not found.</p>
        <button
          onClick={() => onNavigate('feed')}
          className="px-6 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl"
        >
          Back to Feed
        </button>
      </div>
    );
  }

  const isSelf = currentUser && currentUser._id === profileUser._id;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back Button */}
      <button
        onClick={() => onNavigate('feed')}
        className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Profile Banner Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <div className="h-28 -mx-6 -mt-6 sm:-mx-8 sm:-mt-8 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80" />

        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-12 mb-4">
          <img
            src={profileUser.profileImage}
            alt={profileUser.username}
            className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-slate-900 shadow-md bg-white shrink-0"
          />

          {!isSelf && (
            <button
              onClick={handleToggleFollow}
              disabled={followLoading}
              className={`px-5 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-2 transition-colors shadow-sm ${
                isFollowing
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/20'
              }`}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="w-4 h-4" /> Following
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" /> Follow
                </>
              )}
            </button>
          )}
        </div>

        {/* Info */}
        <div className="space-y-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              @{profileUser.username}
            </h1>
            <p className="text-xs text-slate-500">{profileUser.email}</p>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{profileUser.bio}</p>

          <div className="flex items-center gap-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <Grid className="w-4 h-4 text-indigo-500" />
              <span className="font-bold text-slate-900 dark:text-slate-100">{posts.length}</span> Posts
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-purple-500" />
              <span className="font-bold text-slate-900 dark:text-slate-100">{followersCount}</span> Followers
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-pink-500" />
              <span className="font-bold text-slate-900 dark:text-slate-100">{followingCount}</span> Following
            </div>
          </div>
        </div>
      </div>

      {/* User Posts */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 px-1 flex items-center gap-2">
          <Grid className="w-4 h-4 text-indigo-500" /> Posts by @{profileUser.username}
        </h3>

        {posts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center border border-slate-200 dark:border-slate-800">
            <p className="text-sm text-slate-500">This user hasn't posted anything yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onNavigate={onNavigate}
                onPostUpdated={fetchUserProfile}
                showToast={showToast}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
