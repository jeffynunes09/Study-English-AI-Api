import { Router } from 'express';
import { ChatController } from '../controllers/chat.controller';
import { AIConversationService } from '../services/ai-conversation.service';
import { UserRepository } from '../repositories/user.repository';
import { createAIProvider } from '../ai-agent/providers/provider.factory';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

const aiProvider = createAIProvider();
const conversationService = new AIConversationService(aiProvider, new UserRepository());
const controller = new ChatController(conversationService);

router.use(authMiddleware);

router.post('/session', controller.startSession);
router.post('/session/:sessionId/message', controller.sendMessage);
router.get('/session/:sessionId/history', controller.getHistory);

export default router;
