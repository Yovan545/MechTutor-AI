import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';

function App(){
 const [question,setQuestion]=useState('');
 const [language,setLanguage]=useState('Hindi');
 const [level,setLevel]=useState('Diploma');
 const [answer,setAnswer]=useState('');
 const [busy,setBusy]=useState(false);
 async function explain(){
  if(!question.trim()) return;
  setBusy(true); setAnswer('');
  try{
   const r=await fetch('/api/explain',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,language,level})});
   const d=await r.json();
   if(!r.ok) throw new Error(d.error||'Request failed');
   setAnswer(d.answer);
  }catch(e){
   setAnswer(`Demo explanation for: ${question}\n\n${question} is an important mechanical engineering topic. Start with its definition, understand its main parts, then learn its working principle and applications.\n\nFor an AI-generated explanation, configure GEMINI_API_KEY in the server .env file.\n\nError: ${e.message}`);
  }finally{setBusy(false)}
 }
 return <main className="wrap">
  <header><img className="mark" src="/logo.svg" alt="MechTutor AI logo"/><div><h1>MechTutor <span>AI</span></h1><p>Mechanical engineering, made easy.</p></div></header>
  <section className="hero"><div className="eyebrow">YOUR PERSONAL MECHANICAL ENGINEERING TUTOR</div><h2>Understand engineering.<br/><em>Visualise how it works.</em></h2><p>Ask any mechanical engineering question and learn step by step in simple language.</p></section>
  <section className="panel">
   <label>Choose language</label><select value={language} onChange={e=>setLanguage(e.target.value)}><option>Hindi</option><option>English</option><option>Hinglish</option></select>
   <label>Learning level</label><select value={level} onChange={e=>setLevel(e.target.value)}><option>Beginner</option><option>Diploma</option><option>Degree</option></select>
   <label>Your question</label><textarea value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Example: Explain how a CNC machine works..." rows="4"/>
   <button onClick={explain} disabled={busy}>{busy?'Preparing lesson...':'Explain this topic'}</button>
  </section>
  {answer && <section className="answer"><h3>Lesson explanation</h3><pre>{answer}</pre></section>}
  <footer>MechTutor AI · Learn at your own pace</footer>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);
