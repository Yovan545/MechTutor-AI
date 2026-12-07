<p align="center"><img src="public/logo.svg" width="96" alt="MechTutor AI logo"/></p>

# MechTutor AI

A free, mobile-first app for learning mechanical engineering topics in Hindi, English or Hinglish.

## Features
- Ask mechanical engineering questions
- Choose language and learning level
- Demo explanation works without an API key
- Optional Gemini API integration through a backend
- Responsive dark interface, installable on phones (PWA manifest)

## Run locally
1. Install Node.js 18+.
2. `npm install`
3. Copy `server/.env.example` to `server/.env` and add your Gemini API key (optional; without it you get demo answers).
4. Terminal 1: `npm run server`
5. Terminal 2: `npm run dev` (the dev server proxies `/api` to port 3001)

## Deploy for everyone (one service)
Run `npm install && npm run build`, then `npm start`. The server serves the built site and the API together.
Works on any Node host (Render, Railway, Fly.io, etc.). Set `GEMINI_API_KEY` as an environment variable on the host, never in the repo.

Optional env vars: `GEMINI_MODEL` (default `gemini-3.5-flash`) and `RATE_LIMIT_PER_MIN` (default 20 requests per IP per minute, protects your free API key).

Note: GitHub Pages can only host the frontend, not the API server.

## Security
Never commit a real `.env` file or API key. The `.gitignore` excludes them.
