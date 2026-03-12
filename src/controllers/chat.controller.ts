import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AIConversationService } from '../services/ai-conversation.service';
import { AuthRequest } from '../middleware/auth.middleware';
import { Types } from 'mongoose';

const sendMessageSchema = z.object({
  sessionId: z.string().optional(),
  text: z.string().min(1).max(1000),
  isAudio: z.boolean().optional(),
});

export class ChatController {
  constructor(private conversationService: AIConversationService) {}

  startSession = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const sessionId = new Types.ObjectId().toString();
      const botMessage = await this.conversationService.startSession(req.userId!, sessionId);
      res.status(201).json({ sessionId, message: botMessage });
    } catch (err) {
      next(err);
    }
  };

  sendMessage = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = sendMessageSchema.parse(req.body);
      const sessionId = body.sessionId ?? req.params.sessionId;
      const result = await this.conversationService.sendMessage({
        sessionId,
        userId: req.userId!,
        text: body.text,
        isAudio: body.isAudio,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  getHistory = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { sessionId } = req.params;
      const messages = await this.conversationService.getHistory(sessionId);
      res.json({ messages });
    } catch (err) {
      next(err);
    }
  };
}
