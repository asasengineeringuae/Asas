import {AI_ASSISTANT_CONFIG, getPublicAiConfig, getServerAiEnv} from '@/lib/ai/config';
import {detectLanguage} from '@/lib/ai/language';
import {runAiChat} from '@/lib/ai/service';
import {sanitizeHistory} from '@/lib/ai/sanitize';
import {groqSpeak, groqTranscribe} from '@/lib/ai/providers/groq-client';

export const runtime = 'nodejs';

const buckets = new Map();

function rateLimit(key, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  const entry = buckets.get(key) || {count: 0, reset: now + windowMs};
  if (now > entry.reset) {
    entry.count = 0;
    entry.reset = now + windowMs;
  }
  entry.count += 1;
  buckets.set(key, entry);
  return entry.count <= limit;
}

export async function POST(request) {
  try {
    const publicConfig = getPublicAiConfig();
    if (!AI_ASSISTANT_CONFIG.enabled || !publicConfig.liveVoiceEnabled) {
      return Response.json({error: 'Live voice is disabled.', code: 'disabled'}, {status: 503});
    }

    const env = getServerAiEnv();
    if (!env.groqApiKey) {
      return Response.json(
        {error: 'GROQ_API_KEY is not configured on the server.', code: 'missing_key'},
        {status: 503},
      );
    }

    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'anon';
    if (!rateLimit(`ai-voice:${ip}`)) {
      return Response.json({error: 'Too many voice requests.', code: 'rate_limit'}, {status: 429});
    }

    const form = await request.formData();
    const file = form.get('audio');
    if (!file || typeof file.arrayBuffer !== 'function') {
      return Response.json({error: 'Missing audio.', code: 'missing_audio'}, {status: 400});
    }

    const siteLocale = String(form.get('siteLocale') || '') === 'ar' ? 'ar' : 'en';
    const conversationId = String(form.get('conversationId') || '').slice(0, 80) || undefined;
    let history = [];
    try {
      history = sanitizeHistory(JSON.parse(String(form.get('history') || '[]')), 8);
    } catch {
      history = [];
    }

    const userText = await groqTranscribe({
      apiKey: env.groqApiKey,
      model: env.groqSttModel,
      file,
      filename: file.name || 'speech.webm',
      language: siteLocale,
    });

    if (!userText) {
      return Response.json({userText: '', assistantText: '', audioBase64: '', mimeType: ''});
    }

    const language = detectLanguage(userText, siteLocale);
    const result = await runAiChat({
      message: userText,
      history,
      conversationId,
      siteLocale,
      mode: 'voice',
    });

    const speakLang = detectLanguage(result.message, language);
    let speech = {audioBase64: '', mimeType: 'audio/wav'};
    try {
      speech = await groqSpeak({
        apiKey: env.groqApiKey,
        text: result.message,
        language: speakLang,
      });
    } catch (error) {
      console.error('[api/ai/voice-turn] tts', error?.message || error);
    }

    return Response.json({
      userText,
      assistantText: result.message,
      language: result.language || language,
      audioBase64: speech.audioBase64,
      mimeType: speech.mimeType,
      conversationId: result.conversationId || conversationId || null,
      provider: 'groq',
    });
  } catch (error) {
    console.error('[api/ai/voice-turn]', error);
    const code = error?.code === 'missing_key' ? 'missing_key' : 'voice_turn_failed';
    return Response.json(
      {error: error?.message || 'Unable to process voice turn.', code},
      {status: 500},
    );
  }
}
