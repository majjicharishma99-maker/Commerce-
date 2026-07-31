import { Router } from 'express';
import { updateComment, deleteComment } from '../controllers/commentController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.put('/:id', authenticateToken, updateComment);
router.delete('/:id', authenticateToken, deleteComment);

export default router;
