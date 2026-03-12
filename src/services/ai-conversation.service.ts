import { IAIProvider } from '../interfaces/IAIProvider';
import { IUserRepository } from '../interfaces/IUserRepository';
import { CorrectionLogic } from '../ai-agent/correction-logic/correction-logic';
import { ConversationContext } from '../ai-agent/conversation-context/conversation-context';
import { PromptBuilder, EnglishLevel } from '../ai-agent/prompt-builder/prompt-builder';
import { Message } from '../models/message.model';
import { Types } from 'mongoose';

export interface SendMessageDTO {
  sessionId: string;
  userId: string;
  text: string;
  isAudio?: boolean;
}

export interface ConversationResponse {
  message: string;
  correction?: {
    hasErrors: boolean;
    errors: Array<{ type: 'grammar' | 'pronunciation'; detail: string }>;
    suggestion: string;
    encouragement: string;
  };
  phase: 'correction' | 'approved' | 'question';
  fromCache?: boolean;
}

export class AIConversationService {
  private correctionLogic: CorrectionLogic;
  private context: ConversationContext;

  constructor(
    private ai: IAIProvider,
    private userRepo: IUserRepository
  ) {
    this.correctionLogic = new CorrectionLogic(ai);
    this.context = new ConversationContext();
  }

  async startSession(userId: string, sessionId: string): Promise<string> {
    await this.context.clear(sessionId);

    const messages = PromptBuilder.levelCheck();
    const response = await this.ai.chat(messages);

    await this.context.append(sessionId, { role: 'assistant', content: response.text });

    await Message.create({
      sessionId: new Types.ObjectId(sessionId),
      userId: new Types.ObjectId(userId),
      role: 'assistant',
      kind: 'text',
      text: response.text,
    });

    return response.text;
  }

  async sendMessage(dto: SendMessageDTO): Promise<ConversationResponse> {
    const user = await this.userRepo.findById(dto.userId);
    const level = (user?.level ?? 'unknown') as EnglishLevel;

    // 1. Persiste mensagem do usuário
    await Message.create({
      sessionId: new Types.ObjectId(dto.sessionId),
      userId: new Types.ObjectId(dto.userId),
      role: 'user',
      kind: 'text',
      text: dto.text,
    });

    // 2. Adiciona ao contexto da conversa
    await this.context.append(dto.sessionId, { role: 'user', content: dto.text });

    // 3. Análise de correção (com cache Redis)
    const correction = await this.correctionLogic.analyze(dto.text, level);

    if (correction.hasErrors) {
      // Persiste a correção como mensagem do assistente
      await Message.create({
        sessionId: new Types.ObjectId(dto.sessionId),
        userId: new Types.ObjectId(dto.userId),
        role: 'assistant',
        kind: 'correction',
        correction: {
          original: dto.text,
          errors: correction.errors,
          suggestion: correction.suggestion,
        },
      });

      return {
        message: correction.encouragement,
        correction,
        phase: 'correction',
        fromCache: correction.fromCache,
      };
    }

    // 4. Sem erros → avança conversa
    const history = await this.context.load(dto.sessionId);
    const continueMessages = PromptBuilder.continueConversation(history, level);
    const response = await this.ai.chat(continueMessages);

    await this.context.append(dto.sessionId, { role: 'assistant', content: response.text });

    await Message.create({
      sessionId: new Types.ObjectId(dto.sessionId),
      userId: new Types.ObjectId(dto.userId),
      role: 'assistant',
      kind: 'approved',
      text: response.text,
    });

    return { message: response.text, phase: 'approved' };
  }

  async getHistory(sessionId: string) {
    return Message.find({ sessionId: new Types.ObjectId(sessionId) }).sort({ createdAt: 1 });
  }
}
