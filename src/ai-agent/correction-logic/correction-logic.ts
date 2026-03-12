import { IAIProvider } from '../../interfaces/IAIProvider';
import { PromptBuilder, EnglishLevel } from '../prompt-builder/prompt-builder';
import { redis } from '../../config/redis';
import crypto from 'crypto';

export interface CorrectionResult {
  hasErrors: boolean;
  errors: Array<{ type: 'grammar' | 'pronunciation'; detail: string }>;
  suggestion: string;
  encouragement: string;
  fromCache: boolean;
}

// Cache key: hash normalizado do texto para evitar duplicatas por capitalização/espaços
function cacheKey(text: string): string {
  const normalized = text.trim().toLowerCase();
  return `correction:${crypto.createHash('md5').update(normalized).digest('hex')}`;
}

export class CorrectionLogic {
  constructor(private ai: IAIProvider) {}

  async analyze(userText: string, level: EnglishLevel): Promise<CorrectionResult> {
    const key = cacheKey(userText);

    // 1. Tenta cache Redis primeiro (evita chamada ao AI provider)
    const cached = await redis.get(key);
    if (cached) {
      return { ...JSON.parse(cached), fromCache: true };
    }

    // 2. Chama o AI provider via Port (agnóstico ao provider concreto)
    const messages = PromptBuilder.analyzeAndCorrect(userText, level);
    const response = await this.ai.chat(messages);

    let result: Omit<CorrectionResult, 'fromCache'>;
    try {
      result = JSON.parse(response.text);
    } catch {
      // Fallback se o provider não retornou JSON válido
      result = {
        hasErrors: false,
        errors: [],
        suggestion: userText,
        encouragement: response.text,
      };
    }

    // 3. Persiste no Redis apenas se houve erros (valor do cache é a correção)
    if (result.hasErrors) {
      await redis.setex(key, 60 * 60 * 24, JSON.stringify(result)); // TTL 24h
    }

    return { ...result, fromCache: false };
  }
}
