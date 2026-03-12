import { IAIProvider, AIMessage, AIResponse } from '../../interfaces/IAIProvider';
import { env } from '../../config/env';

// Adapter: Ollama (self-hosted) → IAIProvider (Port)
export class OllamaProvider implements IAIProvider {
  private baseUrl: string;
  private model: string;

  constructor() {
    this.baseUrl = env.OLLAMA_BASE_URL ?? 'http://localhost:11434';
    this.model = env.OLLAMA_MODEL ?? 'llama3';
  }

  async chat(messages: AIMessage[]): Promise<AIResponse> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: this.model, messages, stream: false }),
    });

    if (!response.ok) {
      throw new Error(`Ollama error: ${response.statusText}`);
    }

    const data = (await response.json()) as { message?: { content?: string } };
    return { text: data.message?.content ?? '' };
  }
}
