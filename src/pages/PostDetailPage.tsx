import React, { useState, useEffect } from 'react';
import { Post } from '../types';
import { PostCard } from '../components/PostCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ArrowLeft } from 'lucide-react';

interface PostDetailPageProps {
  postId: string;
  onNavigate: (page: string) => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const PostDetailPage: React.FC<PostDetailPageProps> = ({
  postId,
  onNavigate,
  showToast,
}) => {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPost = async () => {
    try {
      const res = await fetch(`/api/posts/${postId}`);
      if (res.ok) {
        const data = await res.json();
        setPost(data.post);
      }
    } catch (err) {
      console.error('Failed to load post detail:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPost();
  }, [postId]);

  if (loading) {
    return (
      <div className="py-12 flex justify-center">
        <LoadingSpinner label="Loading post..." />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
        <p className="text-slate-600 dark:text-slate-300 font-medium">Post not found.</p>
        <button
          onClick={() => onNavigate('feed')}
          className="px-6 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl"
        >
          Back to Feed
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <button
        onClick={() => onNavigate('feed')}
        className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Feed
      </button>

      <PostCard
        post={post}
        onNavigate={onNavigate}
        onPostUpdated={fetchPost}
        showToast={showToast}
      />
    </div>
  );
};
