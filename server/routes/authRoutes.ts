import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.post('/register', upload.single('profileImage'), register);
router.post('/login', login);
router.get('/me', authenticateToken, getMe);

export default router;
