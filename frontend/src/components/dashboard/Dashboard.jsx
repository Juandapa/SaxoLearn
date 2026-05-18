import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useProgress } from '../../hooks/useProgress';
import { C, F } from '../../utils/theme';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function Dashboard({ setView, setLesson }) {
  const { user, logout } = useAuth();
  const { summary, getStatus, update } = useProgress();
  const [lessons, setLessons] = useState([]);

  useEffect(() => {
    const loadLessons = () => {
      const token = localStorage.getItem('saxo_token');
      if (!token) return;
      fetch(`${API}/lessons/`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(r => {
        if (!r.ok) throw new Error('unauthorized');
        return r.json();
      }).then(data => {
        if (Array.isArray(data)) setLessons(data);
      }).catch(console.error);
    };
    // Pequeño delay para asegurar que el token ya está en localStorage después del login
    const t = setTimeout(loadLessons, 50);
    return () => clearTimeout(t);
  }, [user]);

  const openLesson = async (lesson) => {
    setLesson(lesson);
    setView('lesson');
    try {
      if (getStatus(lesson.id) === 'not_started') {
        await update(lesson.id, 'in_progress');
      }
    } catch (e) { console.error(e); }
  };

  const levelLabel = { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' };

  const levelGroups = {
    beginner: lessons.filter(l => l.level === 'beginner'),
    intermediate: lessons.filter(l => l.level === 'intermediate'),
    advanced: lessons.filter(l => l.level === 'advanced'),
  };

  return (
    <div style={{ minHeight: '100vh', background: C.bg, position: 'relative' }}>
      <div className="ambient-glow" />
      <div className="ambient-glow-2" />
      {/* Navbar */}
      <div className="glass-nav" style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: '14px 26px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 24 }}>🎷</span>
          <div>
            <div style={{ fontFamily: F.serif, color: C.gold, fontSize: 18, letterSpacing: 1 }}>SaxoLearn</div>
            <div style={{ fontSize: 11, color: C.muted, fontFamily: F.body }}>Ecosistema de Aprendizaje</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => setView('profile')}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'transparent', border: `1px solid ${C.border}`, borderRadius: 30, padding: '6px 14px', cursor: 'pointer' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.gold + '33', border: `1px solid ${C.gold}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: C.gold, fontFamily: F.serif, fontWeight: 700 }}>
              {(user?.name || '?')[0].toUpperCase()}
            </div>
            <span style={{ fontFamily: F.serif, color: C.text, fontSize: 13 }}>{user?.name?.split(' ')[0]}</span>
          </button>
          <button onClick={() => { logout(); setView('login'); }}
            style={{ background: 'transparent', border: `1px solid ${C.border}`, borderRadius: 7, padding: '5px 12px', color: C.muted, cursor: 'pointer', fontFamily: F.body, fontSize: 12 }}>
            Salir
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px', position: 'relative', zIndex: 1 }}>
        {/* Welcome */}
        <div className="anim-fade-up" style={{ marginBottom: 26 }}>
          <div style={{ fontFamily: F.serif, color: C.text, fontSize: 22, marginBottom: 4 }}>
            Hola, {user?.name?.split(' ')[0]} 👋
          </div>
          <div style={{ color: C.muted, fontFamily: F.body, fontSize: 13 }}>
            {summary?.completed > 0
              ? `${summary.completed} de ${summary.total_lessons} lecciones completadas · ${summary.completion_percentage}%`
              : 'Comienza por la primera lección y avanza a tu ritmo.'}
          </div>
        </div>

        {/* Progress bar */}
        {summary && (
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontFamily: F.serif, color: C.goldBr, fontSize: 14 }}>Progreso total</span>
              <span style={{ fontFamily: F.mono, color: C.gold, fontSize: 14 }}>{summary.completion_percentage}%</span>
            </div>
            <div style={{ height: 6, background: C.border, borderRadius: 3, overflow: 'hidden' }}>
              <div className="progress-bar-fill" style={{ height: '100%', width: `${summary.completion_percentage}%`, background: `linear-gradient(90deg,${C.gold},${C.goldBr})`, borderRadius: 3 }} />
            </div>
          </div>
        )}

        {/* Lesson groups by level */}
        {Object.entries(levelGroups).map(([level, group]) => {
          if (group.length === 0) return null;
          return (
            <div key={level} style={{ marginBottom: 32 }}>
              <div style={{ fontFamily: F.serif, color: C.muted, fontSize: 12, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 14 }}>
                {levelLabel[level]}
              </div>
              <div className="stagger-children" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 12 }}>
                {group.map(l => {
                  const s = getStatus(l.id);
                  return (
                    <div key={l.id} onClick={() => openLesson(l)} className="card-hover"
                      style={{ background: C.card, border: `1px solid ${s === 'completed' ? C.green + '44' : s === 'in_progress' ? C.gold + '33' : C.border}`, borderRadius: 12, padding: 16, cursor: 'pointer', position: 'relative' }}>
                      {s === 'completed' && (
                        <div className="check-pulse" style={{ position: 'absolute', top: 10, right: 10, width: 20, height: 20, borderRadius: '50%', background: C.green + '44', border: `1px solid ${C.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: C.greenBr }}>✓</div>
                      )}
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                        <div style={{ fontSize: 22, flexShrink: 0 }}>{l.icon || '🎷'}</div>
                        <div>
                          <div style={{ fontSize: 10, color: C.muted, fontFamily: F.mono, marginBottom: 2 }}>Lección {l.order_index}</div>
                          <div style={{ fontFamily: F.serif, color: C.text, fontSize: 14, lineHeight: 1.3, marginBottom: 4 }}>{l.title}</div>
                          {l.subtitle && <div style={{ fontSize: 11, color: C.gold + '99', fontFamily: F.body, fontStyle: 'italic' }}>{l.subtitle}</div>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Sheet bank */}
        <div onClick={() => setView('sheets')} className="hover-lift"
          style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 28 }}>🎵</span>
          <div>
            <div style={{ fontFamily: F.serif, color: C.text, fontSize: 15, marginBottom: 3 }}>Banco de Partituras</div>
            <div style={{ fontSize: 12, color: C.muted, fontFamily: F.body }}>Jazz · Blues · Clásico</div>
          </div>
          <span style={{ color: C.muted, fontSize: 16, marginLeft: 'auto' }}>›</span>
        </div>
      </div>
    </div>
  );
}
