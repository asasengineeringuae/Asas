import {geminiProvider} from '@/lib/ai/providers/gemini';
import {groqProvider} from '@/lib/ai/providers/groq';
import {AI_ASSISTANT_CONFIG} from '@/lib/ai/config';

const providers = {
  groq: groqProvider,
  gemini: geminiProvider,
};

export function getAIProvider(name = AI_ASSISTANT_CONFIG.provider) {
  return providers[name] || groqProvider;
}
