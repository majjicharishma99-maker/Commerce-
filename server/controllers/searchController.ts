import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { dbService } from '../services/dbService.js';

export const searchAll = async (req: AuthRequest, res: Response) => {
  try {
    const query = (req.query.q as string) || '';
    if (!query || query.trim() === '') {
      return res.json({ users: [], posts: [] });
    }

    const users = await dbService.searchUsers(query);
    const posts = await dbService.searchPosts(query);

    return res.json({ users, posts });
  } catch (error: any) {
    return res.status(500).json({ message: 'Search failed', error: error.message });
  }
};
