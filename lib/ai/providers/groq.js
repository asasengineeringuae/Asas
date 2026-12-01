import {AIProvider} from '@/lib/ai/providers/AIProvider';
import {getServerAiEnv} from '@/lib/ai/config';
import {buildSystemPrompt} from '@/lib/ai/prompt';
import {groqChatCompletions} from '@/lib/ai/providers/groq-client';

export class GroqProvider extends AIProvider {
  get id() {
    return 'groq';
  }

  isConfigured() {
    return Boolean(getServerAiEnv().groqApiKey);
  }

  async chat({message, history = [], language = 'en', knowledgeContext = '', mode = 'text'}) {
    const env = getServerAiEnv();
    if (!env.groqApiKey) return null;

    const system = buildSystemPrompt({language, knowledgeContext, mode});
    const messages = [{role: 'system', content: system}];
    for (const item of history) {
      messages.push({
        role: item.role === 'assistant' ? 'assistant' : 'user',
        content: String(item.content || ''),
      });
    }
    messages.push({role: 'user', content: message});

    return groqChatCompletions({
      apiKey: env.groqApiKey,
      model: env.groqTextModel,
      messages,
      temperature: 0.3,
      maxTokens: mode === 'voice' ? 280 : 700,
    });
  }

  async createLiveToken() {
    const err = new Error('Groq voice uses /api/ai/voice-turn instead of a live token');
    err.code = 'unsupported';
    throw err;
  }
}

export const groqProvider = new GroqProvider();
