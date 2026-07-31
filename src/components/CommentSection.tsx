import React, { useState, useEffect } from 'react';
import { Comment } from '../types';
import { useAuth } from '../context/AuthContext';
import { Send, Trash2, Edit2, Check, X, MessageSquare } from 'lucide-react';

interface CommentSectionProps {
  postId: string;
  onCommentAdded?: () => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ postId, onCommentAdded, showToast }) => {
  const { user, token } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/posts/${postId}`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments || []);
      }
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!token) {
      showToast('error', 'Please log in to add a comment.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ comment: newComment.trim() }),
      });

      if (res.ok) {
        setNewComment('');
        fetchComments();
        if (onCommentAdded) onCommentAdded();
        showToast('success', 'Comment added!');
      } else {
        const err = await res.json();
        showToast('error', err.message || 'Failed to add comment');
      }
    } catch (err) {
      showToast('error', 'Network error adding comment');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async (commentId: string) => {
    if (!editText.trim() || !token) return;
    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ comment: editText.trim() }),
      });

      if (res.ok) {
        setEditingId(null);
        fetchComments();
        showToast('success', 'Comment updated');
      } else {
        showToast('error', 'Failed to update comment');
      }
    } catch (err) {
      showToast('error', 'Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!token) return;
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        fetchComments();
        if (onCommentAdded) onCommentAdded();
        showToast('success', 'Comment deleted');
      } else {
        showToast('error', 'Failed to delete comment');
      }
    } catch (err) {
      showToast('error', 'Error deleting comment');
    }
  };

  return (
    <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
      {/* Existing Comments List */}
      <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
        {comments.length === 0 ? (
          <p className="text-xs text-center text-slate-400 dark:text-slate-500 py-2 flex items-center justify-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" /> Be the first to comment!
          </p>
        ) : (
          comments.map((c) => {
            const isAuthor = user && (c.userId?._id === user._id || (c.userId as any) === user._id);
            const isEditing = editingId === c._id;

            return (
              <div key={c._id} className="flex gap-2.5 items-start group">
                <img
                  src={c.userId?.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'}
                  alt={c.userId?.username || 'User'}
                  className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
                />
                <div className="flex-1 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 text-xs">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      @{c.userId?.username || 'user'}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="flex-1 px-2 py-1 bg-white dark:bg-slate-900 border rounded-lg text-xs"
                      />
                      <button
                        onClick={() => handleSaveEdit(c._id)}
                        className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1 text-slate-400 hover:bg-slate-200 rounded"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed break-words">{c.comment}</p>
                  )}
                </div>

                {isAuthor && !isEditing && (
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 self-center">
                    <button
                      onClick={() => {
                        setEditingId(c._id);
                        setEditText(c.comment);
                      }}
                      className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                      title="Edit Comment"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteComment(c._id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete Comment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add Comment Input Form */}
      {user && (
        <form onSubmit={handleAddComment} className="flex gap-2 items-center">
          <input
            type="text"
            placeholder="Write a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="flex-1 px-3.5 py-2 text-xs rounded-full bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none transition-all"
          />
          <button
            type="submit"
            disabled={loading || !newComment.trim()}
            className="p-2 rounded-full bg-indigo-600 text-white disabled:opacity-50 hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      )}
    </div>
  );
};
