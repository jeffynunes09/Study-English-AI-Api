import Groq from 'groq-sdk';
import { IAIProvider, AIMessage, AIResponse } from '../../interfaces/IAIProvider';
import { env } from '../../config/env';

// Adapter: Groq → IAIProvider (Port)
export class GroqProvider implements IAIProvider {
  private client: Groq;
  private model = 'llama-3.3-70b-versatile';

  constructor() {
    this.client = new Groq({ apiKey: env.GROQ_API_KEY });
  }

  async chat(messages: AIMessage[]): Promise<AIResponse> {
    const completion = await this.client.chat.completions.create({
      model: this.model,
      messages,
      temperature: 0.7,
      max_tokens: 1024,
    });

    return {
      text: completion.choices[0]?.message?.content ?? '',
      tokensUsed: completion.usage?.total_tokens,
    };
  }
}
