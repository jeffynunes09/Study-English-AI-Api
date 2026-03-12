import { IAIProvider, AIMessage, AIResponse } from '../../interfaces/IAIProvider';

export interface CustomProviderConfig {
  endpoint: string;    // URL da API do usuário
  apiKey: string;
  model: string;
  headers?: Record<string, string>;
}

// Adapter: provider customizado do usuário → IAIProvider (Port)
// Permite que o usuário (premium) traga sua própria AI (OpenAI, Anthropic, etc.)
export class CustomProvider implements IAIProvider {
  constructor(private config: CustomProviderConfig) {}

  async chat(messages: AIMessage[]): Promise<AIResponse> {
    const response = await fetch(this.config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
        ...this.config.headers,
      },
      body: JSON.stringify({ model: this.config.model, messages }),
    });

    if (!response.ok) {
      throw new Error(`Custom provider error: ${response.status} ${response.statusText}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      message?: { content?: string };
    };

    // Compatível com formato OpenAI e Ollama
    const text =
      data.choices?.[0]?.message?.content ??
      data.message?.content ??
      '';

    return { text };
  }
}
