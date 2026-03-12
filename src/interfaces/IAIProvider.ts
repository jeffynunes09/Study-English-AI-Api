export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  text: string;
  tokensUsed?: number;
}

export interface IAIProvider {
  chat(messages: AIMessage[]): Promise<AIResponse>;
}
