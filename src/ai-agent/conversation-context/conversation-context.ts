import { AIMessage } from '../../interfaces/IAIProvider';
import { redis } from '../../config/redis';

const CTX_TTL = 60 * 30; // 30 min de inatividade limpa o contexto
const MAX_HISTORY = 20;   // janela de contexto (evita token overflow)

export class ConversationContext {
  private key(sessionId: string) {
    return `ctx:${sessionId}`;
  }

  async load(sessionId: string): Promise<AIMessage[]> {
    const raw = await redis.get(this.key(sessionId));
    return raw ? JSON.parse(raw) : [];
  }

  async append(sessionId: string, message: AIMessage): Promise<void> {
    const history = await this.load(sessionId);
    history.push(message);

    // Mantém apenas as últimas N mensagens para não explodir o contexto
    const trimmed = history.slice(-MAX_HISTORY);
    await redis.setex(this.key(sessionId), CTX_TTL, JSON.stringify(trimmed));
  }

  async clear(sessionId: string): Promise<void> {
    await redis.del(this.key(sessionId));
  }
}
