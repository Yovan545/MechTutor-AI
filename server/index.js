import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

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

  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'put_your_key_here') {
    return res.json({ answer: `Demo lesson (${language}, ${level})\n\n${question}\n\nThis topic can be understood through its definition, components, working principle, advantages, limitations and applications. Add your Gemini API key to server/.env to enable AI-generated explanations.` });
  }
  try {
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
    const prompt = `Explain this mechanical engineering topic for a ${level} student in ${language}. Use simple language, headings, examples, working steps, applications and a short recap. Topic: ${question}`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || 'AI service error' });
    const answer = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('\n');
    res.json({ answer: answer || 'No answer returned.' });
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
