import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { dbService } from '../services/dbService.js';

export const addComment = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const { id: postId } = req.params;
    const { comment } = req.body;

    if (!comment || comment.trim() === '') {
      return res.status(400).json({ message: 'Comment text cannot be empty.' });
    }

    const newComment = await dbService.addComment(postId, req.user.userId, comment);
    return res.status(201).json({ message: 'Comment added', comment: newComment });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to add comment', error: error.message });
  }
};

export const updateComment = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const { id: commentId } = req.params;
    const { comment } = req.body;

    if (!comment || comment.trim() === '') {
      return res.status(400).json({ message: 'Comment text cannot be empty.' });
    }

    const updated = await dbService.updateComment(commentId, req.user.userId, comment);
    if (!updated) {
      return res.status(404).json({ message: 'Comment not found or unauthorized.' });
    }

    return res.json({ message: 'Comment updated', comment: updated });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update comment', error: error.message });
  }
};

export const deleteComment = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const { id: commentId } = req.params;

    const success = await dbService.deleteComment(commentId, req.user.userId);
    if (!success) {
      return res.status(404).json({ message: 'Comment not found or unauthorized.' });
    }

    return res.json({ message: 'Comment deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to delete comment', error: error.message });
  }
};
