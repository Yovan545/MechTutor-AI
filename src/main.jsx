import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import Player from './Player.jsx';
import Questions from './Questions.jsx';
import { demoLesson } from '../shared/lesson.js';

const API = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

const TOPICS = ['Four stroke engine', 'Refrigeration cycle', 'Gear trains', 'CNC machine working', 'Bernoulli theorem', 'Cam and follower', 'Heat treatment', 'Lathe operations'];

function App() {
  const [question, setQuestion] = useState('');
  const [language, setLanguage] = useState('Hindi');
  const [level, setLevel] = useState('Diploma');
  const [lesson, setLesson] = useState(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function makeLesson() {
    const q = question.trim();
    if (!q) return;
    setBusy(true); setNotice(''); setLesson(null);
    try {
      const r = await fetch(`${API}/api/explain`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, language, level }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Request failed');
      if (!d.lesson) throw new Error('The server sent an old reply. Please update the server.');
      setLesson(d.lesson);
      if (d.demo) setNotice('Demo lesson. Add a Gemini API key on the server to get a real AI lesson and real exam questions for this topic.');
    } catch (e) {
      setLesson(demoLesson(q, language, level));
      setNotice(`Could not reach the AI server, so this is a demo lesson. (${e.message})`);
    } finally { setBusy(false); }
  }

  return <main className="wrap">
    <header><img className="mark" src="/logo.svg" alt="MechTutor AI logo" /><div><h1>MechTutor <span>AI</span></h1><p>Mechanical engineering, made easy.</p></div></header>
    <section className="hero"><div className="eyebrow">YOUR PERSONAL MECHANICAL ENGINEERING TUTOR</div><h2>Understand engineering.<br /><em>Watch how it works.</em></h2><p>Ask any mechanical engineering question. Get a short narrated video lesson and the important exam questions on the topic.</p></section>
    <section className="panel">
      <label>Choose language</label><select value={language} onChange={e => setLanguage(e.target.value)}><option>Hindi</option><option>English</option><option>Hinglish</option></select>
      <label>Learning level</label><select value={level} onChange={e => setLevel(e.target.value)}><option>Beginner</option><option>Diploma</option><option>Degree</option></select>
      <label>Your question</label>
      <div className="chips">{TOPICS.map(t => <button key={t} type="button" className="chip-btn" onClick={() => setQuestion(t)}>{t}</button>)}</div>
      <textarea value={question} onChange={e => setQuestion(e.target.value)} placeholder="Example: Explain how a CNC machine works..." rows="4" />
      <button onClick={makeLesson} disabled={busy}>{busy ? 'Preparing your video lesson...' : 'Make video lesson + important questions'}</button>
    </section>
    {notice && <p className="notice">{notice}</p>}
    {lesson && <section className="answer"><h3>Video lesson</h3><Player lesson={lesson} language={language} /></section>}
    {lesson && <Questions questions={lesson.questions} />}
    <footer>MechTutor AI · Learn at your own pace</footer>
  </main>;
}
createRoot(document.getElementById('root')).render(<App />);
