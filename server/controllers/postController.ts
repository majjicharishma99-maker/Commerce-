import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { dbService } from '../services/dbService.js';

export const getPosts = async (req: AuthRequest, res: Response) => {
  try {
    const posts = await dbService.getPosts();
    return res.json({ posts });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch posts', error: error.message });
  }
};

export const getPostById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const post = await dbService.getPostById(id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    
    const comments = await dbService.getCommentsByPostId(id);
    return res.json({ post, comments });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch post', error: error.message });
  }
};

export const createPost = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { caption } = req.body;
    if (!caption || caption.trim() === '') {
      return res.status(400).json({ message: 'Post caption is required.' });
    }

    let image = '';
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    } else if (req.body.image) {
      image = req.body.image;
    }

    const post = await dbService.createPost({
      userId: req.user.userId,
      caption,
      image,
    });

    return res.status(201).json({ message: 'Post created successfully!', post });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to create post', error: error.message });
  }
};

export const updatePost = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const { id } = req.params;
    const { caption } = req.body;

    if (!caption || caption.trim() === '') {
      return res.status(400).json({ message: 'Caption is required.' });
    }

    const updated = await dbService.updatePost(id, req.user.userId, caption);
    if (!updated) {
      return res.status(404).json({ message: 'Post not found or unauthorized to edit.' });
    }

    return res.json({ message: 'Post updated successfully!', post: updated });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update post', error: error.message });
  }
};

export const deletePost = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const { id } = req.params;

    const success = await dbService.deletePost(id, req.user.userId);
    if (!success) {
      return res.status(404).json({ message: 'Post not found or unauthorized to delete.' });
    }

    return res.json({ message: 'Post deleted successfully!' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to delete post', error: error.message });
  }
};

export const toggleLike = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const { id } = req.params;

    const result = await dbService.toggleLikePost(id, req.user.userId);
    if (!result) return res.status(404).json({ message: 'Post not found' });

    return res.json({
      message: result.isLiked ? 'Post liked' : 'Post unliked',
      post: result.post,
      likesCount: result.post.likes ? result.post.likes.length : 0,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to process like', error: error.message });
  }
};
