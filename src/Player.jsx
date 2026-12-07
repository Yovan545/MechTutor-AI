import React, { useEffect, useRef, useState } from 'react';
import Visual from './Visuals.jsx';

const SPEEDS = [1, 1.25, 0.8];

function pickVoice(voices, language) {
  const want = language === 'Hindi' ? ['hi'] : ['en-in', 'en'];
  for (const w of want) {
    const v = voices.find(x => x.lang && x.lang.toLowerCase().replace('_', '-').startsWith(w));
    if (v) return v;
  }
  return null;
}

const wordCount = t => Math.max(1, (t || '').trim().split(/\s+/).length);
const sceneSeconds = (scene, speed) => Math.max(4, wordCount(scene.narration) / (2.6 * speed) + 1.2);

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d={d} /></svg>
);
const ICONS = {
  play: 'M8 5v14l11-7z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  prev: 'M6 6h2v12H6zM9.5 12L18 6v12z',
  next: 'M16 6h2v12h-2zM6 18V6l8.5 6z',
  sound: 'M3 9v6h4l5 4V5L7 9zM16.5 12a4.5 4.5 0 00-2.5-4v8a4.5 4.5 0 002.5-4z',
  mute: 'M3 9v6h4l5 4V5L7 9zM16 9.5l5 5m0-5l-5 5',
  replay: 'M12 5V2L7 6l5 4V7a5 5 0 11-5 5H5a7 7 0 107-7z'
};

export default function Player({ lesson, language }) {
  const scenes = lesson.scenes;
  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

  const [i, setI] = useState(0);
  const [state, setState] = useState('idle'); // idle | playing | paused | ended
  const [t, setT] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [voices, setVoices] = useState([]);

  const speed = SPEEDS[speedIdx];
  const elapsed = useRef(0);
  const spoken = useRef(false);
  const speakId = useRef(0);
  const useVoice = !!synth && !muted;

  // Reset when a new lesson arrives.
  useEffect(() => { setI(0); setState('idle'); setT(1); }, [lesson]);

  // Voices load asynchronously on most phones.
  useEffect(() => {
    if (!synth) return;
    const load = () => setVoices(synth.getVoices() || []);
    load();
    synth.addEventListener?.('voiceschanged', load);
    return () => synth.removeEventListener?.('voiceschanged', load);
  }, [synth]);

  // Speak the narration of the current scene while playing.
  useEffect(() => {
    elapsed.current = 0;
    spoken.current = false;
    setT(state === 'playing' ? 0 : 1);
    if (state !== 'playing' || !useVoice) return;
    const id = ++speakId.current;
    const u = new SpeechSynthesisUtterance(scenes[i].narration);
    const v = pickVoice(synth.getVoices() || [], language);
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = language === 'Hindi' ? 'hi-IN' : 'en-IN'; }
    u.rate = speed;
    const finish = () => { if (id === speakId.current) spoken.current = true; };
    u.onend = finish;
    u.onerror = finish;
    synth.cancel();
    synth.speak(u);
    return () => { speakId.current++; synth.cancel(); };
  }, [i, state, muted, speedIdx, language, scenes]);

  // Timer: reveals bullet points and moves to the next scene.
  useEffect(() => {
    if (state !== 'playing') return;
    const d = sceneSeconds(scenes[i], speed);
    const timer = setInterval(() => {
      elapsed.current += 0.1;
      const e = elapsed.current;
      setT(useVoice && spoken.current ? 1 : Math.min(0.98, e / d));
      const done = useVoice ? (spoken.current && e > 1) || e > d * 2 + 4 : e >= d;
      if (done) {
        if (i < scenes.length - 1) setI(i + 1);
        else { setState('ended'); setT(1); }
      }
    }, 100);
    return () => clearInterval(timer);
  }, [state, i, speedIdx, useVoice, scenes]);

  // Stop talking when leaving the page.
  useEffect(() => () => { synth && synth.cancel(); }, []);

  const scene = scenes[i];
  const n = scene.points.length;
  const visible = scene.points.map((text, k) => ({ text, k })).filter(({ k }) => t >= 0.08 + (k * 0.7) / Math.max(1, n));

  function playPause() {
    if (state === 'playing') setState('paused');
    else if (state === 'ended') { setI(0); setState('playing'); }
    else setState('playing');
  }
  function go(d) {
    const next = Math.min(scenes.length - 1, Math.max(0, i + d));
    setI(next);
    if (state === 'ended') setState('paused');
  }
  const noHindi = language === 'Hindi' && synth && voices.length > 0 && !pickVoice(voices, 'Hindi');

  return (
    <div className="player">
      <div className="stage" data-scene={i}>
        <div className="stage-top">
          <span className="chip">Scene {i + 1} / {scenes.length}</span>
          <span className="stage-title">{lesson.title}</span>
        </div>
        <div className="vis-wrap"><Visual kind={scene.visual} /></div>
        <h4 className="scene-heading" key={`h${i}`}>{scene.heading}</h4>
        <ul className="points">
          {visible.map(({ text, k }) => <li key={k}>{text}</li>)}
        </ul>
        <p className="caption">{scene.narration}</p>
        {state !== 'playing' && (
          <button className="overlay" onClick={playPause} aria-label={state === 'ended' ? 'Replay lesson' : 'Play lesson'}>
            <Icon d={state === 'ended' ? ICONS.replay : ICONS.play} />
            <span>{state === 'ended' ? 'Replay' : state === 'paused' ? 'Resume' : 'Play lesson'}</span>
          </button>
        )}
      </div>

      <div className="bars" aria-hidden="true">
        {scenes.map((_, k) => (
          <span key={k} className="bar"><span style={{ width: k < i ? '100%' : k === i ? `${Math.round(t * 100)}%` : '0%' }} /></span>
        ))}
      </div>

      <div className="controls">
        <button className="ctl" onClick={() => go(-1)} disabled={i === 0} aria-label="Previous scene"><Icon d={ICONS.prev} /></button>
        <button className="ctl main" onClick={playPause} aria-label={state === 'playing' ? 'Pause' : 'Play'}><Icon d={state === 'playing' ? ICONS.pause : ICONS.play} /></button>
        <button className="ctl" onClick={() => go(1)} disabled={i === scenes.length - 1} aria-label="Next scene"><Icon d={ICONS.next} /></button>
        <button className="ctl" onClick={() => setMuted(m => !m)} aria-label={muted ? 'Turn voice on' : 'Turn voice off'} disabled={!synth}><Icon d={muted || !synth ? ICONS.mute : ICONS.sound} /></button>
        <button className="ctl speed" onClick={() => setSpeedIdx(k => (k + 1) % SPEEDS.length)} aria-label="Change speed">{speed}x</button>
      </div>

      {!synth && <p className="hint">This device cannot speak aloud, so the lesson plays with captions only.</p>}
      {noHindi && <p className="hint">No Hindi voice found on this phone. Captions still play. To hear Hindi, install a Hindi voice in your phone's Text-to-speech settings.</p>}
    </div>
  );
}
