import { Router } from 'express';
import { getProfile, updateProfile, getUserById } from '../controllers/userController.js';
import { toggleFollow } from '../controllers/followController.js';
import { authenticateToken } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, upload.single('profileImage'), updateProfile);
router.get('/:id', authenticateToken, getUserById);
router.post('/:id/follow', authenticateToken, toggleFollow);

export default router;
