import React from 'react';

const GOLD = '#d5a85d';
const NAVY = '#101820';

function gearPath(cx, cy, teeth, ro, ri) {
  const pts = [];
  const step = (2 * Math.PI) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    for (const [off, r] of [[-0.3, ri], [-0.17, ro], [0.17, ro], [0.3, ri]]) {
      const t = a + off * step * 1.6;
      pts.push(`${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t)).toFixed(1)}`);
    }
  }
  return `M${pts.join(' L')}Z`;
}

function Gears() {
  return (
    <svg viewBox="0 0 200 160" className="vis" aria-hidden="true">
      <g className="spin cw" style={{ transformOrigin: '70px 80px' }}>
        <path d={gearPath(70, 80, 12, 46, 36)} fill={GOLD} />
        <circle cx="70" cy="80" r="16" fill={NAVY} />
      </g>
      <g className="spin ccw" style={{ transformOrigin: '138px 80px' }}>
        <path d={gearPath(138, 80, 8, 30, 22)} fill="#9fb4c4" />
        <circle cx="138" cy="80" r="10" fill={NAVY} />
      </g>
    </svg>
  );
}

function Piston() {
  return (
    <svg viewBox="0 0 200 160" className="vis" aria-hidden="true">
      <rect x="70" y="14" width="60" height="78" rx="4" fill="none" stroke="#9fb4c4" strokeWidth="4" />
      <g className="pist">
        <rect x="74" y="34" width="52" height="16" rx="3" fill={GOLD} />
        <rect x="96" y="50" width="8" height="46" fill="#9fb4c4" />
      </g>
      <g style={{ transformOrigin: '100px 128px' }} className="spin cw fast">
        <circle cx="100" cy="128" r="22" fill="none" stroke={GOLD} strokeWidth="4" />
        <circle cx="100" cy="106" r="5" fill={GOLD} />
      </g>
    </svg>
  );
}

function Spring() {
  const zig = 'M100,20 L100,34 L84,40 L116,52 L84,64 L116,76 L84,88 L116,100 L100,106 L100,116';
  return (
    <svg viewBox="0 0 200 160" className="vis" aria-hidden="true">
      <rect x="60" y="12" width="80" height="8" rx="3" fill="#9fb4c4" />
      <g className="coil" style={{ transformOrigin: '100px 20px' }}>
        <path d={zig} fill="none" stroke={GOLD} strokeWidth="4" strokeLinejoin="round" />
      </g>
      <rect className="mass" x="76" y="116" width="48" height="26" rx="5" fill={GOLD} />
    </svg>
  );
}

function Flow() {
  return (
    <svg viewBox="0 0 200 160" className="vis" aria-hidden="true">
      <path d="M10,56 H190 M10,104 H190" stroke="#9fb4c4" strokeWidth="5" strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <circle key={i} className="drop" cx="0" cy={i % 2 ? 72 : 88} r="6" fill={GOLD} style={{ animationDelay: `${i * -0.55}s` }} />
      ))}
    </svg>
  );
}

function Heat() {
  return (
    <svg viewBox="0 0 200 160" className="vis" aria-hidden="true">
      <rect x="84" y="108" width="32" height="14" rx="3" fill="#9fb4c4" />
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(${70 + i * 30} 100)`}>
          <path className="wave" d="M0,0 q8,-10 0,-20 q-8,-10 0,-20" fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round"
            style={{ animationDelay: `${i * -0.7}s` }} />
        </g>
      ))}
    </svg>
  );
}

const MAP = { gear: Gears, piston: Piston, spring: Spring, flow: Flow, heat: Heat };

export default function Visual({ kind }) {
  const C = MAP[kind] || Gears;
  return <C />;
}
