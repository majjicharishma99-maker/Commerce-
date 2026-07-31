import { Router } from 'express';
import { searchAll } from '../controllers/searchController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, searchAll);

export default router;
