<p align="center"><img src="public/logo.svg" width="96" alt="MechTutor AI logo"/></p>

# MechTutor AI

A free, mobile-first app for learning mechanical engineering topics in Hindi, English or Hinglish.

## Features
- Ask any mechanical engineering question (or tap a topic chip)
- Choose language (Hindi, English, Hinglish) and learning level
- **Video lesson:** a short narrated lesson with animated scenes (gears, piston, spring, fluid flow, heat), captions, a progress bar, play/pause, next/previous, mute and speed control
- **Important questions:** the most likely exam questions on the topic (short and long) with model answers
- Demo lesson works without an API key; real AI lessons use the Gemini API through the backend
- Responsive dark interface, installable on phones (PWA manifest)

Narration uses the voice built into the phone or browser, so it needs no extra cost. If the phone has no Hindi voice, the lesson still plays with captions.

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

## Android APK (built by GitHub)
1. Add the workflow file `.github/workflows/build-apk.yml` (see `build-apk.yml` supplied separately).
2. Open the repo's **Actions** tab, choose **Build Android APK**, tap **Run workflow**.
3. After a few minutes, open **Releases** on the repo page and download `MechTutor-AI.apk`.

The APK is a debug-signed build that can be installed directly on a phone. For AI answers inside the app, deploy the server somewhere with HTTPS, then add a repository variable named `API_URL` (Settings, Secrets and variables, Actions, Variables) with the server address and run the workflow again. Without it, the app shows demo answers.
