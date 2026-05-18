import { useState, useRef, useEffect } from 'react';
import { C, F } from '../../utils/theme';

const NOTES_ES = ["Do","Do#","Re","Re#","Mi","Fa","Fa#","Sol","Sol#","La","La#","Si"];

function autoCorr(buf, sr) {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.01) return -1;
  let r1 = 0, r2 = buf.length - 1;
  for (let i = 0; i < buf.length / 2; i++) { if (Math.abs(buf[i]) < 0.2) { r1 = i; break; } }
  for (let i = 1; i < buf.length / 2; i++) { if (Math.abs(buf[buf.length - i]) < 0.2) { r2 = buf.length - i; break; } }
  const sl = buf.slice(r1, r2); const sz = sl.length;
  const c = new Float32Array(sz).fill(0);
  for (let i = 0; i < sz; i++) for (let j = 0; j < sz - i; j++) c[i] += sl[j] * sl[j + i];
  let d = 0; while (c[d] > c[d + 1]) d++;
  let mv = -1, mp = -1; for (let i = d; i < sz; i++) { if (c[i] > mv) { mv = c[i]; mp = i; } }
  if (mp < 1) return -1;
  const x1 = c[mp - 1] || 0, x2 = c[mp], x3 = c[mp + 1] || 0;
  const a = (x1 + x3 - 2 * x2) / 2, b = (x3 - x1) / 2;
  return sr / (a ? mp - b / (2 * a) : mp);
}

function freqToNote(f) {
  if (f < 50 || f > 2000) return null;
  const midi = 12 * (Math.log2(f / 440)) + 69;
  const ni = ((Math.round(midi) % 12) + 12) % 12;
  const cents = Math.round((midi - Math.round(midi)) * 100);
  const octave = Math.floor(Math.round(midi) / 12) - 1;
  return { name: NOTES_ES[ni], cents, freq: Math.round(f * 10) / 10, octave };
}

export default function Tuner({ compact = false, onDetect = null }) {
  const [act, setAct] = useState(false);
  // Nota actual (mientras suena) y nota congelada (última detectada)
  const [note, setNote] = useState(null);   // {name, cents, freq, octave} o null
  const [frozen, setFrozen] = useState(null); // última nota válida
  const silenceTimer = useRef(null);
  const raf = useRef(null);
  const an = useRef(null);
  const str = useRef(null);
  const buf = useRef(null);
  const actx = useRef(null);
  const onDetectRef = useRef(onDetect);
  useEffect(() => { onDetectRef.current = onDetect; }, [onDetect]);

  const SILENCE_DELAY = 1200; // ms antes de marcar como silencio

  const start = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      str.current = s;
      const c = new (window.AudioContext || window.webkitAudioContext)();
      actx.current = c;
      const a = c.createAnalyser();
      an.current = a;
      a.fftSize = 4096;
      c.createMediaStreamSource(s).connect(a);
      buf.current = new Float32Array(a.fftSize);
      setAct(true);

      const det = () => {
        a.getFloatTimeDomainData(buf.current);
        const fq = autoCorr(buf.current, c.sampleRate);
        const ni = freqToNote(fq);

        if (ni) {
          // Nota activa: cancela timer de silencio
          clearTimeout(silenceTimer.current);
          silenceTimer.current = null;
          setNote(ni);
          setFrozen(ni); // actualiza congelada también
          if (onDetectRef.current) onDetectRef.current(ni);
        } else {
          // Sin señal: inicia timer para marcar silencio
          if (!silenceTimer.current) {
            silenceTimer.current = setTimeout(() => {
              setNote(null); // quitar indicador activo
              silenceTimer.current = null;
              if (onDetectRef.current) onDetectRef.current(null);
            }, SILENCE_DELAY);
          }
          // frozen se mantiene con la última nota
        }
        raf.current = requestAnimationFrame(det);
      };
      det();
    } catch (e) {
      alert('Micrófono: ' + e.message);
    }
  };

  const stop = () => {
    cancelAnimationFrame(raf.current);
    clearTimeout(silenceTimer.current);
    str.current?.getTracks().forEach(t => t.stop());
    actx.current?.close();
    setAct(false);
    setNote(null);
    setFrozen(null);
    if (onDetectRef.current) onDetectRef.current(null);
  };

  // Mostrar nota activa si hay, si no mostrar congelada (atenuada)
  const display = note || frozen;
  const isActive = !!note;
  const ndl = Math.max(-50, Math.min(50, display?.cents || 0));

  const tuneColor = !act || !display ? C.muted
    : Math.abs(display.cents) < 8 ? C.green
    : Math.abs(display.cents) < 20 ? C.gold
    : C.redBr;

  const displayColor = isActive ? tuneColor : (display ? C.muted : C.muted);

  if (compact) {
    return (
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ fontFamily: F.mono, fontSize: 22, fontWeight: 700, minWidth: 52, display: 'flex', alignItems: 'baseline', gap: 3 }}>
          <span style={{ color: displayColor, transition: 'color 0.3s' }}>{display ? display.name : '--'}</span>
          {display && <span style={{ fontSize: 12, color: C.muted }}>{display.octave}</span>}
          {!isActive && display && <span style={{ fontSize: 10, color: C.muted, marginLeft: 2 }}>❄</span>}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ height: 5, background: C.border, borderRadius: 3, position: 'relative' }}>
            <div style={{ position: 'absolute', left: '50%', top: -1, width: 1, height: 7, background: C.gold + '66' }} />
            <div style={{ position: 'absolute', top: 0, height: '100%', width: 6, borderRadius: 3, background: displayColor, opacity: isActive ? 1 : 0.4, transition: 'left 0.1s, background 0.3s', left: `calc(50% + ${(ndl / 50) * 44}% - 3px)` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
            <span style={{ fontSize: 9, color: C.muted, fontFamily: F.mono }}>-50¢</span>
            <span style={{ fontSize: 9, color: displayColor, fontFamily: F.mono }}>
              {display ? `${display.cents > 0 ? '+' : ''}${display.cents}¢` : '---'}
            </span>
            <span style={{ fontSize: 9, color: C.muted, fontFamily: F.mono }}>+50¢</span>
          </div>
        </div>
        <button onClick={act ? stop : start}
          style={{ padding: '4px 10px', borderRadius: 6, border: `1px solid ${act ? C.red : C.green}`, background: act ? C.red + '22' : C.green + '22', color: act ? C.redBr : C.greenBr, cursor: 'pointer', fontSize: 11, fontFamily: F.serif }}>
          {act ? '■' : '🎤'}
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
      <div style={{ fontFamily: F.serif, color: C.gold, fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 12 }}>Afinador</div>

      {/* Note display */}
      <div style={{ textAlign: 'center', marginBottom: 4 }}>
        <span style={{ fontSize: 52, fontFamily: F.serif, color: displayColor, fontWeight: 700, transition: 'color 0.3s', opacity: isActive ? 1 : 0.6 }}>
          {display ? display.name : '--'}
        </span>
        {display && <span style={{ fontSize: 18, color: C.muted, fontFamily: F.mono, marginLeft: 4 }}>{display.octave}</span>}
        {!isActive && display && (
          <span style={{ fontSize: 12, color: C.muted, fontFamily: F.body, marginLeft: 8 }}>❄ congelada</span>
        )}
      </div>

      {/* Frequency */}
      <div style={{ textAlign: 'center', fontSize: 11, color: C.muted, fontFamily: F.mono, marginBottom: 14 }}>
        {display ? `${display.freq} Hz` : '--- Hz'}
      </div>

      {/* Tuning meter */}
      <div style={{ position: 'relative', height: 14, background: C.surface, borderRadius: 7, marginBottom: 6, overflow: 'hidden', border: `1px solid ${C.border}` }}>
        <div style={{ position: 'absolute', left: '45%', width: '10%', height: '100%', background: C.green + '22' }} />
        <div style={{ position: 'absolute', left: '50%', top: 0, width: 2, height: '100%', background: C.gold + '88' }} />
        {display && (
          <div style={{
            position: 'absolute', top: '50%', transform: 'translateY(-50%)',
            width: 12, height: 12, borderRadius: '50%',
            background: displayColor, opacity: isActive ? 1 : 0.45,
            boxShadow: isActive ? `0 0 8px ${displayColor}` : 'none',
            transition: 'left 0.1s, background 0.3s',
            left: `calc(50% + ${(ndl / 50) * 45}% - 6px)`
          }} />
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 9, color: C.muted, fontFamily: F.mono }}>-50¢</span>
        <span style={{ fontSize: 12, color: displayColor, fontFamily: F.mono, fontWeight: 700 }}>
          {display
            ? (isActive
                ? (Math.abs(display.cents) < 8 ? '✓ Afinado' : `${display.cents > 0 ? '+' : ''}${display.cents}¢`)
                : `${display.cents > 0 ? '+' : ''}${display.cents}¢ ❄`)
            : '---'}
        </span>
        <span style={{ fontSize: 9, color: C.muted, fontFamily: F.mono }}>+50¢</span>
      </div>

      {/* Correction guide */}
      {display && isActive && Math.abs(display.cents) >= 8 && (
        <div style={{ fontSize: 11, color: C.muted, fontFamily: F.body, textAlign: 'center', marginBottom: 10, padding: '6px 10px', background: C.surface, borderRadius: 6 }}>
          {display.cents > 0 ? '↓ Relaja la embocadura o saca la boquilla' : '↑ Tensa la embocadura o mete la boquilla'}
        </div>
      )}

      <button onClick={act ? stop : start}
        style={{ width: '100%', padding: 8, borderRadius: 8, border: `1px solid ${act ? C.red : C.green}`, background: act ? C.red + '22' : C.green + '22', color: act ? C.redBr : C.greenBr, cursor: 'pointer', fontFamily: F.serif, fontSize: 12, letterSpacing: 2 }}>
        {act ? '🎤 APAGAR' : '🎤 ACTIVAR MIC'}
      </button>
    </div>
  );
}
