const GROQ_BASE = 'https://api.groq.com/openai/v1';

export async function groqChatCompletions({
  apiKey,
  model,
  messages,
  temperature = 0.3,
  maxTokens = 700,
}) {
  const res = await fetch(`${GROQ_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `Groq chat failed (${res.status})`);
  }
  return String(data?.choices?.[0]?.message?.content || '').trim() || null;
}

export async function groqTranscribe({apiKey, model, file, filename, language}) {
  const body = new FormData();
  body.append('file', file, filename || 'speech.webm');
  body.append('model', model);
  body.append('response_format', 'json');
  if (language === 'ar' || language === 'en') body.append('language', language);

  const res = await fetch(`${GROQ_BASE}/audio/transcriptions`, {
    method: 'POST',
    headers: {Authorization: `Bearer ${apiKey}`},
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `Groq transcribe failed (${res.status})`);
  }
  return String(data?.text || '').trim();
}

export async function groqSpeak({apiKey, text, language = 'en'}) {
  const arabic = language === 'ar';
  const payload = {
    model: arabic ? 'playai-tts-arabic' : 'playai-tts',
    voice: arabic ? 'Amira-PlayAI' : 'Fritz-PlayAI',
    input: String(text || '').slice(0, 1200),
    response_format: 'mp3',
  };
  const res = await fetch(`${GROQ_BASE}/audio/speech`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Groq speech failed (${res.status}): ${detail.slice(0, 180)}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  return {
    mimeType: 'audio/mpeg',
    audioBase64: buf.toString('base64'),
  };
}
