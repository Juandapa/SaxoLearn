import { useState, useEffect, useRef } from 'react';
import { C, F } from '../../utils/theme';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
function getToken() { return localStorage.getItem('saxo_token'); }

export default function AIChat({ lessonContext = '' }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([
    { role: 'assistant', content: '¡Hola! Soy Saxi 🎷 ¿En qué te ayudo?' }
  ]);
  const [inp, setInp] = useState('');
  const [load, setLoad] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const bot = useRef(null);

  useEffect(() => { bot.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = async () => {
    if (!inp.trim() || load) return;
    const userMsg = { role: 'user', content: inp };
    setMsgs(prev => [...prev, userMsg]);
    setInp('');
    setLoad(true);
    try {
      const resp = await fetch(`${API}/assistant/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ message: inp, session_id: sessionId, lesson_context: lessonContext }),
      });
      const data = await resp.json();
      if (!sessionId) setSessionId(data.session_id);
      setMsgs(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch {
      setMsgs(prev => [...prev, { role: 'assistant', content: 'Error de conexión.' }]);
    } finally {
      setLoad(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 1000 }}>
      {open && (
        <div style={{ position: 'absolute', bottom: 56, right: 0, width: 320, height: 420, background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, display: 'flex', flexDirection: 'column', boxShadow: '0 8px 32px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
          <div style={{ padding: '10px 14px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: C.surface }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 16 }}>🎷</span>
              <div>
                <div style={{ fontFamily: F.serif, color: C.gold, fontSize: 13, letterSpacing: 1 }}>Saxi</div>
                <div style={{ fontSize: 9, color: C.muted }}>Asistente de saxofón</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'transparent', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 16 }}>×</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {msgs.map((m, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{ maxWidth: '90%', padding: '7px 11px', borderRadius: m.role === 'user' ? '10px 10px 2px 10px' : '10px 10px 10px 2px', background: m.role === 'user' ? C.gold + '22' : C.surface, border: `1px solid ${m.role === 'user' ? C.gold + '44' : C.border}`, fontSize: 12, lineHeight: 1.6, color: C.text, fontFamily: F.body }}>
                  {m.content}
                </div>
              </div>
            ))}
            {load && <div style={{ alignSelf: 'flex-start', padding: '7px 11px', borderRadius: '10px 10px 10px 2px', background: C.surface, border: `1px solid ${C.border}`, color: C.muted, fontSize: 12 }}>...</div>}
            <div ref={bot} />
          </div>
          <div style={{ padding: 8, borderTop: `1px solid ${C.border}`, display: 'flex', gap: 6 }}>
            <input value={inp} onChange={e => setInp(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              placeholder="Escribe tu pregunta..."
              style={{ flex: 1, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 7, padding: '6px 10px', color: C.text, fontSize: 12, fontFamily: F.body, outline: 'none' }} />
            <button onClick={send} disabled={load}
              style={{ padding: '6px 12px', borderRadius: 7, border: `1px solid ${C.gold}`, background: C.gold + '22', color: C.gold, cursor: load ? 'default' : 'pointer', fontSize: 12, opacity: load ? 0.5 : 1 }}>
              →
            </button>
          </div>
        </div>
      )}
      <button onClick={() => setOpen(o => !o)}
        style={{ width: 46, height: 46, borderRadius: '50%', border: `2px solid ${open ? C.gold : C.border}`, background: open ? C.gold + '33' : C.card, color: open ? C.goldBr : C.muted, cursor: 'pointer', fontSize: 20, boxShadow: open ? `0 0 16px ${C.gold}44` : '0 4px 16px rgba(0,0,0,0.4)', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        🎷
      </button>
    </div>
  );
}
