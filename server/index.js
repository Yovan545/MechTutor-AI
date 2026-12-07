import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { demoLesson, normalizeLesson, lessonToText } from '../shared/lesson.js';

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '.env') });
dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '20kb' }));

// Light, generous per-IP limit so one visitor cannot drain the shared free API key.
const hits = new Map();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = Number(process.env.RATE_LIMIT_PER_MIN || 20);
function rateLimit(req, res, next) {
  const now = Date.now();
  const rec = hits.get(req.ip) || { start: now, n: 0 };
  if (now - rec.start > WINDOW_MS) { rec.start = now; rec.n = 0; }
  rec.n++;
  hits.set(req.ip, rec);
  if (rec.n > MAX_PER_WINDOW) return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
  next();
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (now - v.start > WINDOW_MS) hits.delete(k); }, WINDOW_MS).unref();

const LANGS = ['Hindi', 'English', 'Hinglish'];
const LEVELS = ['Beginner', 'Diploma', 'Degree'];

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/explain', rateLimit, async (req, res) => {
  let { question, language = 'Hindi', level = 'Diploma' } = req.body || {};
  if (typeof question !== 'string' || !question.trim()) return res.status(400).json({ error: 'Please enter a question.' });
  question = question.trim().slice(0, 1000);
  if (!LANGS.includes(language)) language = 'Hindi';
  if (!LEVELS.includes(level)) level = 'Diploma';

  const send = (lesson, demo = false) => res.json({ lesson, answer: lessonToText(lesson), demo });

  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'put_your_key_here') return send(demoLesson(question, language, level), true);

  try {
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
    const base = process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com';
    const scriptRule = language === 'Hindi' ? 'Write everything in Hindi using Devanagari script.'
      : language === 'Hinglish' ? 'Write everything in Hinglish: Hindi words in Roman letters mixed with simple English.'
      : 'Write everything in simple English.';
    const prompt = `You are a mechanical engineering teacher making a short narrated video lesson for a ${level} student. ${scriptRule}
Topic or question: ${question}
Reply with ONLY valid JSON (no markdown, no code fences) in exactly this shape:
{"title":"short lesson title","scenes":[{"heading":"max 6 words","points":["max 8 words","max 8 words","max 8 words"],"narration":"2 to 3 short spoken sentences, plain text, no symbols","visual":"gear|piston|spring|flow|heat"}],"questions":[{"type":"short or long","q":"an important exam question on this topic","a":"a clear, technically correct model answer"}]}
Make 5 or 6 scenes in this order: what it is, main parts, how it works step by step, a simple example, applications, quick recap. Pick the visual that best matches each scene.
Then add 6 to 8 questions that are most likely to be asked in exams on this topic: a mix of short questions (2 to 3 marks, answer in 2 to 4 sentences) and long questions (5 to 8 marks, answer in clear steps). Do not use markdown symbols anywhere.`;
    const response = await fetch(`${base}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 8192 } })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || 'AI service error' });
    const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('\n');
    const lesson = normalizeLesson(text, question);
    if (!lesson) return res.status(502).json({ error: 'The AI returned an empty answer. Please try again.' });
    send(lesson);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Serve the built frontend so one deploy (npm run build && npm start) runs everything.
const dist = path.join(__dirname, '..', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`MechTutor API running on ${port}`));
