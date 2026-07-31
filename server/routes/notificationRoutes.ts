import { Router } from 'express';
import { getNotifications, markRead } from '../controllers/notificationController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, getNotifications);
router.put('/read', authenticateToken, markRead);

export default router;
