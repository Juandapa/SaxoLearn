import { useState, useRef, useEffect, useCallback } from 'react';
import { C, F } from '../../utils/theme';

const TEMPO_MARKS = [
  { name: 'Larghissimo', max: 24 }, { name: 'Largo', max: 40 },
  { name: 'Larghetto', max: 60 }, { name: 'Adagio', max: 76 },
  { name: 'Andante', max: 108 }, { name: 'Moderato', max: 120 },
  { name: 'Allegretto', max: 132 }, { name: 'Allegro', max: 168 },
  { name: 'Presto', max: 200 }, { name: 'Prestissimo', max: 300 },
];

function getTempoMark(bpm) {
  return TEMPO_MARKS.find(t => bpm <= t.max)?.name || 'Prestissimo';
}

export default function Metronome({ compact = false, initialBpm = 60 }) {
  const [bpm, setBpm] = useState(initialBpm);
  const [ts, setTs] = useState(4);
  const [run, setRun] = useState(false);
  const [beat, setBeat] = useState(-1);
  const actx = useRef(null);
  const nxt = useRef(0);
  const br = useRef(0);
  const tmr = useRef(null);
  const bRef = useRef(bpm);
  const tsRef = useRef(ts);
  useEffect(() => { bRef.current = bpm; }, [bpm]);
  useEffect(() => { tsRef.current = ts; }, [ts]);

  const click = (b, t) => {
    const o = actx.current.createOscillator();
    const g = actx.current.createGain();
    o.connect(g); g.connect(actx.current.destination);
    o.frequency.value = b === 0 ? 1400 : 880;
    g.gain.setValueAtTime(b === 0 ? 0.7 : 0.4, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    o.start(t); o.stop(t + 0.08);
  };

  const sched = useCallback(() => {
    while (nxt.current < actx.current.currentTime + 0.1) {
      click(br.current, nxt.current);
      setBeat(br.current);
      br.current = (br.current + 1) % tsRef.current;
      nxt.current += 60 / bRef.current;
    }
    tmr.current = setTimeout(sched, 25);
  }, []);

  const toggle = () => {
    if (run) {
      clearTimeout(tmr.current);
      setRun(false); setBeat(-1);
    } else {
      if (!actx.current) actx.current = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.current.state === 'suspended') actx.current.resume();
      nxt.current = actx.current.currentTime;
      br.current = 0; sched(); setRun(true);
    }
  };

  const tap = useRef({ times: [], last: 0 });
  const handleTap = () => {
    const now = Date.now();
    if (now - tap.current.last > 2000) tap.current.times = [];
    tap.current.times.push(now);
    tap.current.last = now;
    if (tap.current.times.length > 4) tap.current.times.shift();
    if (tap.current.times.length >= 2) {
      const diffs = tap.current.times.slice(1).map((t, i) => t - tap.current.times[i]);
      const avg = diffs.reduce((a, b) => a + b) / diffs.length;
      setBpm(Math.round(Math.min(220, Math.max(30, 60000 / avg))));
    }
  };

  if (compact) {
    return (
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ fontFamily: F.mono, color: C.text, fontSize: 22, fontWeight: 700, minWidth: 40 }}>{bpm}</div>
        <div style={{ display: 'flex', gap: 3 }}>
          {Array.from({ length: ts }).map((_, i) => (
            <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: beat === i ? (i === 0 ? C.goldBr : C.gold) : C.border, transition: 'background 0.05s' }} />
          ))}
        </div>
        <input type="range" min={30} max={220} value={bpm} onChange={e => setBpm(+e.target.value)}
          style={{ flex: 1, accentColor: C.gold }} />
        <button onClick={toggle}
          style={{ padding: '4px 10px', borderRadius: 6, border: `1px solid ${run ? C.red : C.gold}`, background: run ? C.red + '22' : C.gold + '22', color: run ? C.redBr : C.gold, cursor: 'pointer', fontSize: 11 }}>
          {run ? '■' : '▶'}
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
      <div style={{ fontFamily: F.serif, color: C.gold, fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 12 }}>Metrónomo</div>

      {/* BPM display */}
      <div style={{ textAlign: 'center', marginBottom: 2 }}>
        <span style={{ fontSize: 42, fontFamily: F.mono, color: run ? C.goldBr : C.text, fontWeight: 700 }}>{bpm}</span>
        <span style={{ fontSize: 12, color: C.muted, fontFamily: F.body, marginLeft: 6 }}>BPM</span>
      </div>
      <div style={{ textAlign: 'center', fontSize: 11, color: C.muted, fontFamily: F.body, marginBottom: 10, fontStyle: 'italic' }}>
        {getTempoMark(bpm)}
      </div>

      {/* Beat indicators */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 12 }}>
        {Array.from({ length: ts }).map((_, i) => (
          <div key={i} style={{
            width: 14, height: 14, borderRadius: '50%',
            background: beat === i ? (i === 0 ? C.goldBr : C.gold) : C.border,
            boxShadow: beat === i ? `0 0 10px ${i === 0 ? C.goldBr : C.gold}` : 'none',
            transition: 'all 0.05s'
          }} />
        ))}
      </div>

      {/* Slider */}
      <input type="range" min={30} max={220} value={bpm} onChange={e => setBpm(+e.target.value)}
        style={{ width: '100%', accentColor: C.gold, marginBottom: 8 }} />

      {/* Preset buttons */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
        {[50, 60, 72, 80, 96, 120].map(v => (
          <button key={v} onClick={() => setBpm(v)}
            style={{ flex: 1, padding: '3px 0', borderRadius: 5, border: `1px solid ${bpm === v ? C.gold : C.border}`, background: bpm === v ? C.gold + '22' : 'transparent', color: bpm === v ? C.gold : C.muted, cursor: 'pointer', fontSize: 10, fontFamily: F.mono }}>
            {v}
          </button>
        ))}
      </div>

      {/* Time signature */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 10, justifyContent: 'center' }}>
        {[2, 3, 4, 6].map(n => (
          <button key={n} onClick={() => setTs(n)}
            style={{ padding: '4px 10px', borderRadius: 6, border: `1px solid ${ts === n ? C.gold : C.border}`, background: ts === n ? C.gold + '22' : 'transparent', color: ts === n ? C.gold : C.muted, cursor: 'pointer', fontSize: 12, fontFamily: F.mono }}>
            {n}/4
          </button>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={toggle} style={{ flex: 2, padding: 8, borderRadius: 8, border: `1px solid ${run ? C.red : C.gold}`, background: run ? C.red + '22' : C.gold + '22', color: run ? C.redBr : C.gold, cursor: 'pointer', fontFamily: F.serif, fontSize: 12, letterSpacing: 1 }}>
          {run ? '⏹ DETENER' : '▶ INICIAR'}
        </button>
        <button onClick={handleTap} style={{ flex: 1, padding: 8, borderRadius: 8, border: `1px solid ${C.border}`, background: 'transparent', color: C.muted, cursor: 'pointer', fontFamily: F.body, fontSize: 12 }}>
          TAP
        </button>
      </div>
    </div>
  );
}
