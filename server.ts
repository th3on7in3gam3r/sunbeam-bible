import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Zephyr']);
const MAX_CACHE_ENTRIES = 64;

const ttsCache = new Map<string, string>();

// Each new narration costs Gemini credits, so one visitor (or a bot) cannot run up the bill.
// Cached narrations are free and not counted.
const PER_VISITOR_LIMIT = Number(process.env.TTS_PER_VISITOR_LIMIT) || 60;
const PER_VISITOR_WINDOW_MS = 10 * 60 * 1000;
const DAILY_LIMIT = Number(process.env.TTS_DAILY_LIMIT) || 3000;
const visitorUse = new Map<string, number[]>();
let dailyUse = { day: '', count: 0 };

function allowNarration(visitor: string): boolean {
  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);
  if (dailyUse.day !== today) dailyUse = { day: today, count: 0 };
  if (dailyUse.count >= DAILY_LIMIT) return false;
  const recent = (visitorUse.get(visitor) ?? []).filter((t) => now - t < PER_VISITOR_WINDOW_MS);
  if (recent.length >= PER_VISITOR_LIMIT) {
    visitorUse.set(visitor, recent);
    return false;
  }
  recent.push(now);
  visitorUse.set(visitor, recent);
  dailyUse.count += 1;
  if (visitorUse.size > 5000) {
    for (const [key, times] of visitorUse) {
      if (!times.some((t) => now - t < PER_VISITOR_WINDOW_MS)) visitorUse.delete(key);
    }
  }
  return true;
}

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function cacheAudio(key: string, base64Data: string) {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = ttsCache.keys().next().value;
    if (firstKey) {
      ttsCache.delete(firstKey);
    }
  }
  ttsCache.set(key, base64Data);
}

async function createServer() {
  const app = express();
  // Behind Cloud Run or another proxy, use the visitor's address rather than the proxy's.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/tts', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const rawVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';
      const voice = ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Kore';
      // English or Kiswahili. Luganda has no studio voice yet; the app doesn't ask for it.
      const lang = req.body?.lang === 'sw' ? 'sw' : 'en';
      const speechLanguage = lang === 'sw' ? 'sw-KE' : 'en-US';

      if (!rawText) {
        return res.status(400).json({ error: 'Story text is required for narration.' });
      }
      if (rawText.length > 1400) {
        return res.status(400).json({ error: 'Text exceeds maximum narration length.' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'Studio voice narration is not configured on this server.',
        });
      }

      const cacheKey = `${lang}:${voice}:${rawText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        return res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      }

      if (!allowNarration(req.ip || 'unknown')) {
        // The app falls back to the device's own voice when this happens.
        return res.status(429).json({ error: 'Studio narration is resting for a moment.' });
      }

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: rawText,
            annotations: [
              {
                type: 'speech_metadata',
                style:
                  lang === 'sw'
                    ? 'Warm, cheerful, gentle children storybook narrator reading clearly and expressively in Kiswahili to a 7-year-old child in East Africa.'
                    : 'Warm, cheerful, gentle children storybook narrator reading clearly and expressively to a 7-year-old child.',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: speechLanguage,
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        return res.status(502).json({ error: 'Audio narration could not be generated.' });
      }

      cacheAudio(cacheKey, audio.data);
      return res.json({ audioBase64: audio.data, mimeType: 'audio/wav', cached: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected narration error.';
      console.error('TTS generation error:', message);
      // Details stay in the server log; the app only needs to know to use the device voice.
      return res.status(500).json({ error: 'Audio narration could not be generated.' });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(__dirname, 'dist'));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sunbeam Bible server running at http://localhost:${PORT}`);
  });
}

createServer();
