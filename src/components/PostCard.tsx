import React, { useState } from 'react';
import { Post } from '../types';
import { useAuth } from '../context/AuthContext';
import { Heart, MessageCircle, MoreVertical, Trash2, Edit3, Share2, Check } from 'lucide-react';
import { CommentSection } from './CommentSection';
import { motion, AnimatePresence } from 'motion/react';

interface PostCardProps {
  post: Post;
  onNavigate: (page: string) => void;
  onPostUpdated: () => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onNavigate,
  onPostUpdated,
  showToast,
}) => {
  const { user, token } = useAuth();
  const [likes, setLikes] = useState<string[]>(post.likes || []);
  const [isLiked, setIsLiked] = useState<boolean>(() => {
    return user ? (post.likes || []).includes(user._id) : false;
  });
  const [likesCount, setLikesCount] = useState<number>((post.likes || []).length);
  const [showComments, setShowComments] = useState<boolean>(false);
  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [caption, setCaption] = useState<string>(post.caption);
  const [isLikeAnimating, setIsLikeAnimating] = useState<boolean>(false);

  const authorId = post.userId?._id;
  const isAuthor = user && authorId === user._id;

  const handleLike = async () => {
    if (!token) {
      showToast('error', 'Please log in to like posts.');
      return;
    }

    // Optimistic update
    const nextState = !isLiked;
    setIsLiked(nextState);
    setLikesCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));
    if (nextState) setIsLikeAnimating(true);

    try {
      const res = await fetch(`/api/posts/${post._id}/like`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setLikesCount(data.likesCount);
      } else {
        // revert on failure
        setIsLiked(!nextState);
        setLikesCount((prev) => (nextState ? Math.max(0, prev - 1) : prev + 1));
      }
    } catch (err) {
      setIsLiked(!nextState);
      setLikesCount((prev) => (nextState ? Math.max(0, prev - 1) : prev + 1));
    } finally {
      setTimeout(() => setIsLikeAnimating(false), 500);
    }
  };

  const handleSaveEdit = async () => {
    if (!token || !caption.trim()) return;
    try {
      const res = await fetch(`/api/posts/${post._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ caption }),
      });

      if (res.ok) {
        setIsEditing(false);
        setShowMenu(false);
        showToast('success', 'Post caption updated!');
        onPostUpdated();
      } else {
        showToast('error', 'Failed to update post.');
      }
    } catch (err) {
      showToast('error', 'Error updating post.');
    }
  };

  const handleDelete = async () => {
    if (!token) return;
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      const res = await fetch(`/api/posts/${post._id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        showToast('success', 'Post deleted');
        onPostUpdated();
      } else {
        showToast('error', 'Failed to delete post');
      }
    } catch (err) {
      showToast('error', 'Error deleting post');
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.origin + `#post=${post._id}`);
    showToast('info', 'Post link copied to clipboard!');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden transition-all hover:shadow-md">
      {/* Card Header */}
      <div className="p-4 flex items-center justify-between">
        <div 
          onClick={() => onNavigate(`user/${authorId}`)}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <img
            src={post.userId?.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'}
            alt={post.userId?.username || 'User'}
            className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 group-hover:border-indigo-500 transition-colors"
          />
          <div>
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              @{post.userId?.username || 'user'}
            </h3>
            <p className="text-[11px] text-slate-400">
              {new Date(post.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
        </div>

        {/* Action Menu if Author */}
        {isAuthor && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -5 }}
                  className="absolute right-0 mt-1 w-36 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 py-1.5 z-20"
                >
                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Caption
                  </button>
                  <button
                    onClick={handleDelete}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Post
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Caption Content / Edit Mode */}
      <div className="px-4 pb-3">
        {isEditing ? (
          <div className="space-y-2">
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full p-2.5 text-sm rounded-xl border border-indigo-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
              rows={3}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsEditing(false)}
                className="px-3 py-1 text-xs font-medium rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-3 py-1 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 flex items-center gap-1"
              >
                <Check className="w-3 h-3" /> Save
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
            {post.caption}
          </p>
        )}
      </div>

      {/* Post Image */}
      {post.image && (
        <div className="relative overflow-hidden bg-slate-100 dark:bg-slate-950 max-h-[500px] flex items-center justify-center">
          <img
            src={post.image}
            alt="Post content"
            className="w-full h-auto max-h-[500px] object-cover"
            loading="lazy"
          />
        </div>
      )}

      {/* Post Interaction Bar */}
      <div className="p-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-4">
          {/* Like Button */}
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 text-xs font-semibold p-2 rounded-xl transition-all ${
              isLiked
                ? 'text-rose-600 dark:text-rose-500 bg-rose-50 dark:bg-rose-950/30'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <motion.div animate={isLikeAnimating ? { scale: [1, 1.4, 1] } : { scale: 1 }}>
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </motion.div>
            <span>{likesCount} {likesCount === 1 ? 'Like' : 'Likes'}</span>
          </button>

          {/* Comment Toggle Button */}
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 text-xs font-semibold p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Comments</span>
          </button>
        </div>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Share Post"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {/* Comments Drawer / Section */}
      {showComments && (
        <div className="px-4 pb-4">
          <CommentSection
            postId={post._id}
            onCommentAdded={onPostUpdated}
            showToast={showToast}
          />
        </div>
      )}
    </div>
  );
};
