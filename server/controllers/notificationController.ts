import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { dbService } from '../services/dbService.js';

export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const notifications = await dbService.getUserNotifications(req.user.userId);
    return res.json({ notifications });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch notifications', error: error.message });
  }
};

export const markRead = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    await dbService.markNotificationsRead(req.user.userId);
    return res.json({ message: 'Notifications marked as read' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update notifications', error: error.message });
  }
};
