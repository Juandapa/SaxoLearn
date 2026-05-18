import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useProgress } from '../../hooks/useProgress';
import { C, F } from '../../utils/theme';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function ProfilePage({ onBack }) {
  const { user } = useAuth();
  const { summary, progress } = useProgress();
  const [lessons, setLessons] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('saxo_token');
    if (!token) return;
    fetch(`${API}/lessons/`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setLessons(data);
        }
      })
      .catch(err => console.error('Error cargando lecciones en perfil:', err));
  }, []);

  const joinDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Fecha no disponible';

  const levelLabel = { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' };

  // Cruzar progreso con lecciones reales
  const getLessonInfo = (lessonId) => {
    const lesson = lessons.find(l => l.id === lessonId);
    if (lesson) return { title: lesson.title, order: lesson.order_index, level: lesson.level };
    return null;
  };

  // Filtrar progreso: solo mostrar lecciones que existen
  const validProgress = progress.filter(p => getLessonInfo(p.lesson_id) !== null);

  // Ordenar por order_index de la lección
  const sortedProgress = [...validProgress].sort((a, b) => {
    const infoA = getLessonInfo(a.lesson_id);
    const infoB = getLessonInfo(b.lesson_id);
    return (infoA?.order || 0) - (infoB?.order || 0);
  });

  return (
    <div style={{ minHeight: '100vh', background: C.bg }}>
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: '13px 22px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <button onClick={onBack} style={{ background: 'transparent', border: `1px solid ${C.border}`, borderRadius: 7, padding: '5px 13px', color: C.muted, cursor: 'pointer', fontFamily: F.body, fontSize: 13 }}>← Volver</button>
        <div style={{ fontFamily: F.serif, color: C.text, fontSize: 16 }}>Mi Perfil</div>
      </div>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '30px 20px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: C.gold + '33', border: `2px solid ${C.gold}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontFamily: F.serif, color: C.gold, fontWeight: 700 }}>
            {(user?.name || '?')[0].toUpperCase()}
          </div>
          <div>
            <div style={{ fontFamily: F.serif, color: C.text, fontSize: 22, marginBottom: 3 }}>{user?.name}</div>
            <div style={{ fontSize: 13, color: C.muted, fontFamily: F.body }}>{user?.email}</div>
            <div style={{ fontSize: 12, color: C.muted, fontFamily: F.body, marginTop: 3 }}>
              {levelLabel[user?.level] || 'Principiante'} · Miembro desde {joinDate}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 28 }}>
          {[
            { label: 'Lecciones completadas', value: summary?.completed || 0, color: C.green },
            { label: 'En progreso', value: summary?.in_progress || 0, color: C.gold },
            { label: 'Por empezar', value: (summary?.total_lessons || 0) - (summary?.completed || 0) - (summary?.in_progress || 0), color: C.muted },
          ].map((s, i) => (
            <div key={i} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 18, textAlign: 'center' }}>
              <div style={{ fontSize: 36, fontFamily: F.mono, color: s.color, fontWeight: 700, marginBottom: 6 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: C.muted, fontFamily: F.body }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Barra de progreso */}
        {summary && (
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontFamily: F.serif, color: C.goldBr, fontSize: 14 }}>Progreso total</span>
              <span style={{ fontFamily: F.mono, color: C.gold, fontSize: 14 }}>{summary.completion_percentage}%</span>
            </div>
            <div style={{ height: 8, background: C.border, borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${summary.completion_percentage}%`, background: `linear-gradient(90deg,${C.gold},${C.goldBr})`, transition: 'width 0.6s', borderRadius: 4 }} />
            </div>
          </div>
        )}

        {/* Tiempo total */}
        {summary && summary.total_time_minutes > 0 && (
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: '16px 20px', marginBottom: 20 }}>
            <div style={{ fontFamily: F.serif, color: C.muted, fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>Tiempo de práctica total</div>
            <div style={{ fontFamily: F.mono, color: C.gold, fontSize: 24 }}>
              {Math.floor(summary.total_time_minutes / 60)}h {Math.round(summary.total_time_minutes % 60)}min
            </div>
          </div>
        )}

        {/* Lista de todas las lecciones con estado */}
        {lessons.length > 0 && (
          <div>
            <div style={{ fontFamily: F.serif, color: C.muted, fontSize: 12, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 14 }}>Progreso por lección</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[...lessons].sort((a, b) => (a.order_index || 0) - (b.order_index || 0)).map(lesson => {
                const prog = progress.find(p => p.lesson_id === lesson.id);
                const status = prog?.status || 'not_started';
                const levelTag = lesson.level === 'intermediate' ? 'Intermedio' : lesson.level === 'advanced' ? 'Avanzado' : 'Principiante';
                return (
                  <div key={lesson.id} style={{ background: C.card, border: `1px solid ${status === 'completed' ? C.green + '44' : status === 'in_progress' ? C.gold + '33' : C.border}`, borderRadius: 10, padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{
                        width: 26, height: 26, borderRadius: '50%',
                        background: status === 'completed' ? C.green + '22' : status === 'in_progress' ? C.gold + '22' : C.surface,
                        border: `1px solid ${status === 'completed' ? C.green + '44' : status === 'in_progress' ? C.gold + '44' : C.border}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 11, fontFamily: F.mono, color: status === 'completed' ? C.greenBr : status === 'in_progress' ? C.gold : C.muted, fontWeight: 700, flexShrink: 0,
                      }}>{lesson.order_index || '?'}</span>
                      <div>
                        <div style={{ fontFamily: F.body, color: C.text, fontSize: 13 }}>{lesson.title}</div>
                        <div style={{ fontFamily: F.body, color: C.muted, fontSize: 10 }}>{levelTag}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: status === 'completed' ? C.greenBr : status === 'in_progress' ? C.gold : C.muted, fontFamily: F.mono }}>
                      {status === 'completed' ? '✓ Completada' : status === 'in_progress' ? '● En progreso' : '○ No iniciada'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
