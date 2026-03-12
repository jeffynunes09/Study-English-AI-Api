import { Router } from 'express';
import authRoutes from './auth.routes';
import chatRoutes from './chat.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/chat', chatRoutes);

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

export default router;
