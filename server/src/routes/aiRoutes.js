import express from 'express';
import { suggestEstimate } from '../controllers/aiController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/suggest-estimate', authenticateToken, suggestEstimate);

export default router;
