import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { C, F } from '../../utils/theme';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function Toast({ msg, type }) {
  return (
    <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999, padding: '12px 20px', borderRadius: 10, background: type === 'success' ? C.green + 'ee' : C.red + 'ee', border: `1px solid ${type === 'success' ? C.greenBr : C.redBr}`, color: '#fff', fontFamily: F.serif, fontSize: 14, display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 24px rgba(0,0,0,0.4)' }}>
      <span>{type === 'success' ? '✓' : '✗'}</span>{msg}
    </div>
  );
}

export default function AuthPages() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pwd, setPwd] = useState('');
  const [err, setErr] = useState('');
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setErr(''); setLoading(true);
    if (!email.trim() || !pwd.trim()) { setErr('Todos los campos son obligatorios.'); setLoading(false); return; }
    try {
      if (mode === 'register') {
        if (!name.trim()) { setErr('Ingresa tu nombre completo.'); setLoading(false); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr('El correo no es válido.'); setLoading(false); return; }
        await register(name.trim(), email.trim().toLowerCase(), pwd);
        setToast({ msg: '¡Cuenta creada exitosamente!', type: 'success' });
      } else {
        await login(email.trim().toLowerCase(), pwd);
      }
    } catch (e) {
      setErr(e.message || 'Error al iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  // Crear usuario demo si no existe y luego iniciar sesión
  const loginDemo = async () => {
    setLoading(true); setErr('');
    try {
      // Intentar login directo
      await login('demo@saxo.edu', 'demo123');
    } catch {
      // Si no existe, crearlo primero
      try {
        const res = await fetch(`${API}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Usuario Demo', email: 'demo@saxo.edu', password: 'demo123', level: 'beginner' }),
        });
        if (res.ok || res.status === 400) {
          // 400 = ya existe, intentar login de todas formas
          await login('demo@saxo.edu', 'demo123');
        } else {
          setErr('No se pudo crear el usuario demo.');
        }
      } catch (e2) {
        setErr('Error de conexión. Verifica que el servidor esté corriendo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, position: 'relative', overflow: 'hidden' }}>
      <div className="ambient-glow" />
      <div className="ambient-glow-2" />
      {toast && <div className="toast-enter"><Toast msg={toast.msg} type={toast.type} /></div>}
      <div style={{ width: '100%', maxWidth: 400, position: 'relative', zIndex: 1 }} className="anim-fade-up">
        <div style={{ textAlign: 'center', marginBottom: 34 }}>
          <div className="sax-float" style={{ fontSize: 46, marginBottom: 8 }}>🎷</div>
          <div style={{ fontFamily: F.serif, color: C.gold, fontSize: 26, letterSpacing: 2, marginBottom: 4 }}>SaxoLearn</div>
          <div style={{ color: C.muted, fontFamily: F.body, fontSize: 13 }}>Ecosistema de Aprendizaje de Saxofón</div>
        </div>
        <div className="anim-fade-scale" style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 28, boxShadow: '0 12px 48px rgba(0,0,0,0.3)' }}>
          <div style={{ display: 'flex', gap: 0, marginBottom: 22, background: C.surface, borderRadius: 9, padding: 4 }}>
            {[['login', 'Iniciar Sesión'], ['register', 'Registrarse']].map(([m, l]) => (
              <button key={m} onClick={() => { setMode(m); setErr(''); }}
                style={{ flex: 1, padding: '8px 0', borderRadius: 7, border: 'none', background: mode === m ? C.card : 'transparent', color: mode === m ? C.gold : C.muted, cursor: 'pointer', fontFamily: F.serif, fontSize: 13, letterSpacing: 1, transition: 'all 0.3s cubic-bezier(0.22,0.61,0.36,1)', boxShadow: mode === m ? '0 2px 12px rgba(0,0,0,0.2)' : 'none' }}>
                {l}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }} className="tab-content" key={mode}>
            {mode === 'register' && (
              <div className="anim-fade-up">
                <label style={{ fontSize: 12, color: C.muted, fontFamily: F.body, display: 'block', marginBottom: 5 }}>Nombre completo</label>
                <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSubmit()} placeholder="Tu nombre"
                  style={{ width: '100%', background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 13px', color: C.text, fontSize: 14, fontFamily: F.body, outline: 'none', boxSizing: 'border-box' }} />
              </div>
            )}
            <div>
              <label style={{ fontSize: 12, color: C.muted, fontFamily: F.body, display: 'block', marginBottom: 5 }}>Correo electrónico</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSubmit()} placeholder="tu@correo.com"
                style={{ width: '100%', background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 13px', color: C.text, fontSize: 14, fontFamily: F.body, outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ fontSize: 12, color: C.muted, fontFamily: F.body, display: 'block', marginBottom: 5 }}>Contraseña</label>
              <input type="password" value={pwd} onChange={e => setPwd(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSubmit()} placeholder="••••••••"
                style={{ width: '100%', background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 13px', color: C.text, fontSize: 14, fontFamily: F.body, outline: 'none', boxSizing: 'border-box' }} />
            </div>
            {err && <div className="anim-fade-in" style={{ fontSize: 12, color: C.redBr, fontFamily: F.body, textAlign: 'center', padding: '8px', background: C.red + '18', borderRadius: 7, border: `1px solid ${C.red}44` }}>{err}</div>}
            <button onClick={handleSubmit} disabled={loading} className="btn-primary"
              style={{ padding: '11px', borderRadius: 9, border: `1px solid ${C.gold}`, background: `linear-gradient(135deg,${C.gold}33,${C.gold}11)`, color: C.gold, cursor: loading ? 'default' : 'pointer', fontFamily: F.serif, fontSize: 14, letterSpacing: 2, marginTop: 4, opacity: loading ? 0.7 : 1 }}>
              {loading ? '...' : (mode === 'login' ? 'ENTRAR →' : 'CREAR CUENTA →')}
            </button>
            {mode === 'login' && (
              <button onClick={loginDemo} disabled={loading}
                style={{ padding: '9px', borderRadius: 9, border: `1px solid ${C.border}`, background: 'transparent', color: C.muted, cursor: loading ? 'default' : 'pointer', fontFamily: F.body, fontSize: 13, opacity: loading ? 0.7 : 1 }}>
                {loading ? '...' : 'Entrar como Demo'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
