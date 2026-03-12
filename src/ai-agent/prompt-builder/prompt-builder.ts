import { AIMessage } from '../../interfaces/IAIProvider';

export type EnglishLevel = 'beginner' | 'intermediate' | 'advanced' | 'unknown';

const SYSTEM_BASE = `You are an English tutor AI assistant.
Your job is to help users improve their English through conversation.
Always be encouraging, patient, and constructive.
Keep your responses concise and clear.`;

export const PromptBuilder = {
  levelCheck(): AIMessage[] {
    return [
      { role: 'system', content: `${SYSTEM_BASE}\nAsk the user one open-ended question to assess their English level. Keep it simple and friendly.` },
      { role: 'user', content: 'Start the level assessment.' },
    ];
  },

  analyzeAndCorrect(userText: string, level: EnglishLevel): AIMessage[] {
    return [
      {
        role: 'system',
        content: `${SYSTEM_BASE}
The user's level is: ${level}.
Analyze the user's sentence for grammar and pronunciation issues.
Respond ONLY in this exact JSON format, no extra text:
{
  "hasErrors": boolean,
  "errors": [{ "type": "grammar" | "pronunciation", "detail": "explanation" }],
  "suggestion": "corrected sentence if errors exist, otherwise same sentence",
  "encouragement": "short positive message"
}`,
      },
      { role: 'user', content: userText },
    ];
  },

  continueConversation(history: AIMessage[], level: EnglishLevel): AIMessage[] {
    return [
      {
        role: 'system',
        content: `${SYSTEM_BASE}
The user's level is: ${level}.
Continue the conversation naturally.
If the user made no errors, praise them briefly and ask the next question.
Keep responses appropriate for their level.`,
      },
      ...history,
    ];
  },

  nextQuestion(topic: string, level: EnglishLevel): AIMessage[] {
    return [
      {
        role: 'system',
        content: `${SYSTEM_BASE}
Ask the user a new conversational question about the topic: "${topic}".
Adjust complexity for level: ${level}.`,
      },
      { role: 'user', content: 'Next question please.' },
    ];
  },
};
