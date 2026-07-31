import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { dbService } from '../services/dbService.js';

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const user = await dbService.findUserById(req.user.userId);
    if (!user) return res.status(404).json({ message: 'User profile not found' });
    return res.json({ user });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { username, bio } = req.body;
    let profileImage: string | undefined;

    if (req.file) {
      profileImage = `/uploads/${req.file.filename}`;
    } else if (req.body.profileImage) {
      profileImage = req.body.profileImage;
    }

    if (username) {
      const existing = await dbService.findUserByUsername(username);
      if (existing && existing._id.toString() !== req.user.userId) {
        return res.status(400).json({ message: 'Username is already taken by another user.' });
      }
    }

    const updatedUser = await dbService.updateUserProfile(req.user.userId, {
      username,
      bio,
      profileImage,
    });

    return res.json({ message: 'Profile updated successfully!', user: updatedUser });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update profile', error: error.message });
  }
};

export const getUserById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const user = await dbService.findUserById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Also fetch user's posts
    const allPosts = await dbService.getPosts();
    const userPosts = allPosts.filter((p: any) => {
      const pUserId = p.userId?._id ? p.userId._id.toString() : p.userId.toString();
      return pUserId === id;
    });

    return res.json({ user, posts: userPosts });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch user', error: error.message });
  }
};
