import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { dbService } from '../services/dbService.js';

export const toggleFollow = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const { id: targetUserId } = req.params;

    if (targetUserId === req.user.userId) {
      return res.status(400).json({ message: 'You cannot follow yourself.' });
    }

    const result = await dbService.toggleFollowUser(req.user.userId, targetUserId);
    if (!result) return res.status(404).json({ message: 'Target user not found.' });

    return res.json({
      message: result.isFollowing ? 'User followed' : 'User unfollowed',
      ...result,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to process follow/unfollow', error: error.message });
  }
};
