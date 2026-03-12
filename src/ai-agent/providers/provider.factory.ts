import { IAIProvider } from '../../interfaces/IAIProvider';
import { GroqProvider } from './groq.provider';
import { OllamaProvider } from './ollama.provider';
import { CustomProvider, CustomProviderConfig } from './custom.provider';
import { env } from '../../config/env';

export type ProviderType = 'groq' | 'ollama' | 'custom';

// Factory: escolhe qual adapter instanciar com base no tipo
// Free-tier default: Groq → Ollama como fallback
// Premium: CustomProvider com config do usuário
export function createAIProvider(
  type: ProviderType = 'groq',
  customConfig?: CustomProviderConfig
): IAIProvider {
  switch (type) {
    case 'custom':
      if (!customConfig) throw new Error('customConfig is required for custom provider');
      return new CustomProvider(customConfig);

    case 'ollama':
      return new OllamaProvider();

    case 'groq':
    default:
      if (!env.GROQ_API_KEY) {
        console.warn('⚠ GROQ_API_KEY not set — falling back to Ollama');
        return new OllamaProvider();
      }
      return new GroqProvider();
  }
}
