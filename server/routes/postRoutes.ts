import { Router } from 'express';
import { getPosts, getPostById, createPost, updatePost, deletePost, toggleLike } from '../controllers/postController.js';
import { addComment } from '../controllers/commentController.js';
import { authenticateToken } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.get('/', getPosts);
router.get('/:id', getPostById);
router.post('/', authenticateToken, upload.single('image'), createPost);
router.put('/:id', authenticateToken, updatePost);
router.delete('/:id', authenticateToken, deletePost);

// Like route: POST /api/posts/:id/like
router.post('/:id/like', authenticateToken, toggleLike);

// Comment route: POST /api/posts/:id/comment
router.post('/:id/comment', authenticateToken, addComment);

export default router;
