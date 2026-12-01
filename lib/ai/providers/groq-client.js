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

function splitForTts(text, max = 180) {
  const clean = String(text || '')
    .replace(/[#*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return [];
  if (clean.length <= max) return [clean];
  const parts = [];
  let rest = clean;
  while (rest.length && parts.length < 5) {
    if (rest.length <= max) {
      parts.push(rest);
      break;
    }
    const window = rest.slice(0, max);
    const cut = Math.max(window.lastIndexOf('۔'), window.lastIndexOf('.'), window.lastIndexOf('!'), window.lastIndexOf('؟'), window.lastIndexOf(' '), 40);
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return parts;
}

function concatWav(buffers) {
  const valid = buffers.filter((b) => b && b.length > 44);
  if (!valid.length) return Buffer.alloc(0);
  if (valid.length === 1) return valid[0];
  const header = Buffer.from(valid[0].subarray(0, 44));
  const bodies = valid.map((b) => b.subarray(44));
  const body = Buffer.concat(bodies);
  header.writeUInt32LE(36 + body.length, 4);
  header.writeUInt32LE(body.length, 40);
  return Buffer.concat([header, body]);
}

async function groqSpeechChunk({apiKey, text, language}) {
  const arabic = language === 'ar';
  const payload = {
    model: arabic ? 'canopylabs/orpheus-arabic-saudi' : 'canopylabs/orpheus-v1-english',
    voice: arabic ? 'noura' : 'austin',
    input: text,
    response_format: 'wav',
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
    throw new Error(`Groq speech failed (${res.status}): ${detail.slice(0, 220)}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

export async function groqSpeak({apiKey, text, language = 'en'}) {
  const chunks = splitForTts(text);
  if (!chunks.length) return {mimeType: 'audio/wav', audioBase64: ''};

  const buffers = [];
  for (const chunk of chunks) {
    buffers.push(await groqSpeechChunk({apiKey, text: chunk, language}));
  }
  const wav = concatWav(buffers);
  return {
    mimeType: 'audio/wav',
    audioBase64: wav.toString('base64'),
  };
}
