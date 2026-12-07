import React, { useState } from 'react';

const TABS = [
  ['all', 'All'],
  ['short', 'Short (2-3 marks)'],
  ['long', 'Long (5-8 marks)']
];

export default function Questions({ questions }) {
  const [tab, setTab] = useState('all');
  const [openAll, setOpenAll] = useState(false);
  if (!questions?.length) return null;
  const list = questions.map((x, idx) => ({ ...x, idx })).filter(x => tab === 'all' || x.type === tab);
  return (
    <section className="answer questions">
      <h3>Important questions</h3>
      <p className="sub">Most likely exam questions on this topic. Try answering first, then tap a question to check the model answer.</p>
      <div className="tabs" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'tab on' : 'tab'} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <button className="linkbtn" onClick={() => setOpenAll(o => !o)}>{openAll ? 'Hide all answers' : 'Show all answers'}</button>
      <div className="qlist">
        {list.map(x => (
          <details key={`${x.idx}-${openAll}`} open={openAll}>
            <summary><span className={`tag ${x.type}`}>{x.type === 'long' ? 'Long' : 'Short'}</span>{x.q}</summary>
            <p className="ans">{x.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
