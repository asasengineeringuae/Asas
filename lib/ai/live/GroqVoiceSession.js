/**
 * Turn-based Groq voice: mic → Whisper → chat → PlayAI TTS.
 */

function pickMimeType() {
  const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
  return types.find((type) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) || '';
}

export class GroqVoiceSession {
  constructor({
    conversationId,
    siteLocale = 'en',
    history = [],
    maxSessionMinutes = 5,
    onState,
    onTranscript,
    onError,
    onLimit,
  } = {}) {
    this.conversationId = conversationId;
    this.siteLocale = siteLocale;
    this.history = [...history];
    this.maxSessionMinutes = maxSessionMinutes;
    this.onState = onState;
    this.onTranscript = onTranscript;
    this.onError = onError;
    this.onLimit = onLimit;
    this.startedAt = 0;
    this.stopped = false;
    this.busy = false;
    this.stream = null;
    this.recorder = null;
    this.chunks = [];
    this.context = null;
    this.timer = null;
    this.silenceTimer = null;
    this.speaking = false;
    this.audioEl = null;
  }

  getElapsedSeconds() {
    if (!this.startedAt) return 0;
    return Math.floor((Date.now() - this.startedAt) / 1000);
  }

  async start() {
    if (!navigator?.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      const err = new Error('live_unsupported');
      err.code = 'live_unsupported';
      throw err;
    }

    this.stopped = false;
    this.startedAt = Date.now();
    this.onState?.('connecting');

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true},
      });
    } catch (error) {
      const err = new Error('microphone_denied');
      err.code = error?.name === 'NotFoundError' ? 'microphone_unavailable' : 'microphone_denied';
      throw err;
    }

    this.onState?.('listening');
    this.#startRecorder();
    this.#watchSilence();
    this.timer = window.setInterval(() => {
      if (this.getElapsedSeconds() >= this.maxSessionMinutes * 60) {
        this.onLimit?.();
        void this.stop();
      }
    }, 1000);
  }

  async stop() {
    this.stopped = true;
    if (this.timer) window.clearInterval(this.timer);
    if (this.silenceTimer) window.clearTimeout(this.silenceTimer);
    this.#stopRecorder();
    this.stream?.getTracks?.().forEach((track) => track.stop());
    this.stream = null;
    try {
      await this.context?.close?.();
    } catch {
      /* ignore */
    }
    this.context = null;
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
    }
    this.onState?.('disconnected');
  }

  #startRecorder() {
    if (!this.stream || this.stopped) return;
    const mimeType = pickMimeType();
    this.chunks = [];
    this.recorder = mimeType ? new MediaRecorder(this.stream, {mimeType}) : new MediaRecorder(this.stream);
    this.recorder.ondataavailable = (event) => {
      if (event.data?.size) this.chunks.push(event.data);
    };
    this.recorder.start(250);
  }

  #stopRecorder() {
    try {
      if (this.recorder && this.recorder.state !== 'inactive') this.recorder.stop();
    } catch {
      /* ignore */
    }
    this.recorder = null;
  }

  #watchSilence() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.context = new AudioCtx();
    const source = this.context.createMediaStreamSource(this.stream);
    const analyser = this.context.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);

    const tick = () => {
      if (this.stopped) return;
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i += 1) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / data.length);
      const loud = rms > 0.045;
      if (loud) {
        this.speaking = true;
        if (this.silenceTimer) {
          window.clearTimeout(this.silenceTimer);
          this.silenceTimer = null;
        }
      } else if (this.speaking && !this.busy && !this.silenceTimer) {
        this.silenceTimer = window.setTimeout(() => {
          this.silenceTimer = null;
          this.speaking = false;
          void this.#flushTurn();
        }, 900);
      }
      if (!this.stopped) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  async #flushTurn() {
    if (this.stopped || this.busy || !this.recorder) return;
    this.busy = true;
    this.onState?.('thinking');

    const blobPromise = new Promise((resolve) => {
      const rec = this.recorder;
      rec.onstop = () => {
        resolve(new Blob(this.chunks, {type: rec.mimeType || 'audio/webm'}));
      };
    });
    this.#stopRecorder();
    const blob = await blobPromise;

    try {
      if (blob.size < 1200) {
        if (!this.stopped) {
          this.#startRecorder();
          this.onState?.('listening');
        }
        return;
      }

      const form = new FormData();
      form.append('audio', blob, 'speech.webm');
      form.append('siteLocale', this.siteLocale);
      form.append('conversationId', this.conversationId || '');
      form.append('history', JSON.stringify(this.history));

      const res = await fetch('/api/ai/voice-turn', {method: 'POST', body: form});
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data.error || 'voice_turn_failed');
        err.code = data.code || 'voice_turn_failed';
        throw err;
      }

      if (data.userText) {
        this.onTranscript?.({role: 'user', text: data.userText, final: true});
        this.history.push({role: 'user', content: data.userText});
      }
      if (data.assistantText) {
        this.onTranscript?.({role: 'assistant', text: data.assistantText, final: true});
        this.history.push({role: 'assistant', content: data.assistantText});
      }

      if (data.audioBase64) {
        this.onState?.('speaking');
        await this.#playBase64(data.audioBase64, data.mimeType || 'audio/wav');
      } else if (data.assistantText) {
        this.onState?.('speaking');
        await this.#speakBrowser(data.assistantText, data.language || this.siteLocale);
      }
    } catch (error) {
      if (error?.code === 'missing_key') this.onError?.(error);
      else this.onError?.(error);
      this.onState?.('error');
    } finally {
      this.busy = false;
      if (!this.stopped) {
        this.#startRecorder();
        this.onState?.('listening');
      }
    }
  }

  #playBase64(base64, mimeType) {
    return new Promise((resolve) => {
      try {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([bytes], {type: mimeType || 'audio/wav'}));
        const audio = new Audio(url);
        audio.volume = 1;
        this.audioEl = audio;
        const done = () => {
          URL.revokeObjectURL(url);
          resolve();
        };
        audio.onended = done;
        audio.onerror = done;
        audio.play().then(() => {}).catch(done);
      } catch {
        resolve();
      }
    });
  }

  #speakBrowser(text, language) {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        resolve();
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text || ''));
      utter.lang = language === 'ar' ? 'ar-AE' : 'en-US';
      utter.rate = 1;
      utter.onend = resolve;
      utter.onerror = resolve;
      window.speechSynthesis.speak(utter);
    });
  }
}
