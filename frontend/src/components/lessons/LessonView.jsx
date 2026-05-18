import { useState, useEffect, useRef } from 'react';
import { C, F } from '../../utils/theme';
import Tuner from '../tuner/Tuner';
import Metronome from '../metronome/Metronome';
import AudioFeedback from '../feedback/AudioFeedback';
import FingeringDiagram from '../shared/FingeringDiagram';
import LessonImage from '../shared/LessonImage';
import ReviewTab from './ReviewTab';
import LessonEditor from '../admin/LessonEditor';
import { useProgress } from '../../hooks/useProgress';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function getUser() { try { return JSON.parse(localStorage.getItem('saxo_user') || '{}'); } catch { return {}; } }

function parseField(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try { return JSON.parse(val); } catch { return []; }
  }
  return [];
}

function TheoryBlock({ block }) {
  const { t, c, items, src, caption } = block;
  if (t === 'h1') return <h1 style={{ fontFamily: F.serif, color: C.text, fontSize: 20, fontWeight: 700, margin: '20px 0 12px', borderBottom: `1px solid ${C.border}`, paddingBottom: 8 }}>{c}</h1>;
  if (t === 'h2') return <h2 style={{ fontFamily: F.serif, color: C.goldBr, fontSize: 16, fontWeight: 600, margin: '16px 0 8px' }}>{c}</h2>;
  if (t === 'p') return <p style={{ fontFamily: F.body, color: C.text, fontSize: 14, lineHeight: 1.8, margin: '0 0 12px' }}>{c}</p>;
  if (t === 'image') return <LessonImage id={src || c} caption={caption} />;
  if (t === 'tip') return (
    <div style={{ background: C.gold + '11', borderLeft: `3px solid ${C.gold}`, borderRadius: '0 8px 8px 0', padding: '12px 16px', margin: '12px 0', fontSize: 13, color: C.text, fontFamily: F.body, lineHeight: 1.7 }}>
      <span style={{ color: C.gold, fontWeight: 700 }}>💡 </span>{c}
    </div>
  );
  if (t === 'steps' && items) return (
    <div style={{ margin: '12px 0' }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 10, alignItems: 'flex-start' }}>
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: C.gold + '22', border: `1px solid ${C.gold}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: C.gold, fontFamily: F.mono, flexShrink: 0, marginTop: 1 }}>{i + 1}</div>
          <div style={{ fontFamily: F.body, color: C.text, fontSize: 13, lineHeight: 1.7, flex: 1 }}>{item}</div>
        </div>
      ))}
    </div>
  );
  if (t === 'parts' && items) return (
    <div style={{ margin: '12px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map((item, i) => (
        <div key={i} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: '10px 14px' }}>
          <div style={{ fontFamily: F.serif, color: C.goldBr, fontSize: 13, marginBottom: 4 }}>{item.n}</div>
          <div style={{ fontFamily: F.body, color: C.muted, fontSize: 12, lineHeight: 1.6 }}>{item.d}</div>
        </div>
      ))}
    </div>
  );
  return null;
}

// Quiz ABC interactivo (opción múltiple)
function QuizAbc({ step, onComplete, done }) {
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const options = Array.isArray(step.options) ? step.options : [];
  const correctIndex = typeof step.correct === 'number' ? step.correct : 0;

  const submit = () => {
    if (selected === null) return;
    setShowResult(true);
    if (selected === correctIndex) {
      setTimeout(() => onComplete(), 800);
    }
  };

  const isCorrect = showResult && selected === correctIndex;
  const isWrong = showResult && selected !== correctIndex;

  return (
    <div>
      {step.question && (
        <div style={{
          fontFamily: F.body, color: C.text, fontSize: 14, lineHeight: 1.7,
          marginBottom: 14, padding: '12px 14px', background: C.card,
          borderRadius: 8, border: `1px solid ${C.border}`,
        }}>
          {step.question}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
        {options.map((opt, i) => {
          const letter = String.fromCharCode(65 + i); // A, B, C, D
          const isSel = selected === i;
          const isCorr = showResult && i === correctIndex;
          const isInc = showResult && isSel && i !== correctIndex;
          let bg = C.card, border = C.border, color = C.text;
          if (isCorr) { bg = C.green + '22'; border = C.greenBr; color = C.greenBr; }
          else if (isInc) { bg = C.red + '22'; border = C.redBr; color = C.redBr; }
          else if (isSel) { bg = C.gold + '22'; border = C.gold; color = C.goldBr; }
          return (
            <button
              key={i}
              onClick={() => !showResult && setSelected(i)}
              disabled={showResult && !isCorrect}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 14px', borderRadius: 8,
                background: bg, border: `1px solid ${border}`, color,
                cursor: showResult ? 'default' : 'pointer',
                fontFamily: F.body, fontSize: 13, textAlign: 'left',
                transition: 'all 0.2s',
              }}
            >
              <span style={{
                width: 24, height: 24, borderRadius: '50%',
                background: isCorr ? C.greenBr : isInc ? C.redBr : C.gold + '33',
                color: (isCorr || isInc) ? '#000' : C.gold,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontFamily: F.serif, fontWeight: 700,
                flexShrink: 0,
              }}>{letter}</span>
              <span style={{ flex: 1 }}>{opt}</span>
              {isCorr && <span style={{ fontSize: 16 }}>✓</span>}
              {isInc && <span style={{ fontSize: 16 }}>✗</span>}
            </button>
          );
        })}
      </div>

      {!showResult && (
        <button
          onClick={submit}
          disabled={selected === null}
          style={{
            padding: '8px 18px', borderRadius: 8,
            border: `1px solid ${C.gold}`, background: C.gold + '22',
            color: C.gold, fontFamily: F.serif, fontSize: 13,
            cursor: selected === null ? 'default' : 'pointer',
            opacity: selected === null ? 0.5 : 1,
          }}
        >
          Comprobar respuesta
        </button>
      )}

      {isWrong && (
        <div style={{
          padding: '10px 14px', borderRadius: 8,
          background: C.red + '11', border: `1px solid ${C.red}44`,
          color: C.text, fontFamily: F.body, fontSize: 13, lineHeight: 1.6,
          marginTop: 10,
        }}>
          {step.explanation
            ? <><span style={{ color: C.gold }}>💡 </span>{step.explanation}</>
            : 'Respuesta incorrecta. Revisa la teoría y vuelve a intentarlo.'}
          <div style={{ marginTop: 8 }}>
            <button onClick={() => { setShowResult(false); setSelected(null); }} style={{
              padding: '5px 12px', borderRadius: 6,
              border: `1px solid ${C.gold}55`, background: C.gold + '11',
              color: C.gold, fontFamily: F.body, fontSize: 12, cursor: 'pointer',
            }}>↺ Intentar de nuevo</button>
          </div>
        </div>
      )}

      {isCorrect && (
        <div style={{
          padding: '10px 14px', borderRadius: 8,
          background: C.green + '11', border: `1px solid ${C.green}44`,
          color: C.greenBr, fontFamily: F.body, fontSize: 13, marginTop: 10,
        }}>
          ✓ ¡Correcto!{step.explanation ? ' ' + step.explanation : ''}
        </div>
      )}
    </div>
  );
}

function PracticeItem({ step, idx, lesson, onComplete, done }) {
  const [expanded, setExpanded] = useState(false);
  const [started, setStarted] = useState(false);
  const [seconds, setSeconds] = useState(step.duration || 60);
  const timer = useRef(null);

  const startTimer = () => {
    setStarted(true);
    timer.current = setInterval(() => {
      setSeconds(s => {
        if (s <= 1) { clearInterval(timer.current); onComplete(); return 0; }
        return s - 1;
      });
    }, 1000);
  };

  return (
    <div style={{ background: done ? C.green + '11' : C.surface, border: `1px solid ${done ? C.green + '44' : expanded ? C.gold + '44' : C.border}`, borderRadius: 12, marginBottom: 10, overflow: 'hidden', transition: 'all 0.25s ease' }}>
      <div onClick={() => setExpanded(e => !e)} style={{ padding: '14px 18px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', background: done ? C.green + '33' : expanded ? C.gold + '22' : C.card, border: `1px solid ${done ? C.green : expanded ? C.gold : C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: done ? C.greenBr : expanded ? C.gold : C.muted, fontFamily: F.mono, flexShrink: 0, transition: 'all 0.25s' }}>
          {done ? '✓' : idx + 1}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: F.serif, color: done ? C.greenBr : C.text, fontSize: 14 }}>{step.title}</div>
          {step.subtitle && <div style={{ fontSize: 11, color: C.muted, fontFamily: F.body, marginTop: 2 }}>{step.subtitle}</div>}
        </div>
        {step.bpm && <div style={{ fontSize: 11, color: C.gold, fontFamily: F.mono }}>♩={step.bpm}</div>}
        <span style={{ color: C.muted, fontSize: 14, transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.25s' }}>›</span>
      </div>

      {expanded && (
        <div style={{ padding: '0 18px 18px', borderTop: `1px solid ${C.border}`, animation: 'fadeSlideIn 0.3s ease' }}>
          <div style={{ height: 12 }} />

          {/* Imagen opcional (subida por admin o id predefinido) */}
          {step.illus && <LessonImage id={step.illus} />}

          {/* Tipo: fingering — diagrama(s) de digitación */}
          {step.type === 'fingering' && (() => {
            const notes = Array.isArray(step.fingerNotes) && step.fingerNotes.length > 0
              ? step.fingerNotes
              : step.fingerNote ? [step.fingerNote] : [];
            return (
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {notes.map((n, ni) => (
                    <FingeringDiagram key={ni} note={n} />
                  ))}
                </div>
                {step.text && (
                  <div style={{ fontFamily: F.body, color: C.text, fontSize: 13, lineHeight: 1.7, marginTop: 12, whiteSpace: 'pre-line' }}>{step.text}</div>
                )}
              </div>
            );
          })()}

          {/* Texto principal para otros tipos */}
          {step.text && step.type !== 'fingering' && step.type !== 'quiz_abc' && (
            <div style={{ fontFamily: F.body, color: C.text, fontSize: 13, lineHeight: 1.7, marginBottom: 14, whiteSpace: 'pre-line' }}>{step.text}</div>
          )}

          {/* BPM badge */}
          {step.bpm && (step.type !== 'scale_detect') && (
            <div style={{ marginBottom: 10, padding: '6px 12px', background: C.gold + '11', borderRadius: 6, fontSize: 12, color: C.gold, fontFamily: F.mono, display: 'inline-block' }}>
              🥁 Metrónomo: {step.bpm} BPM
            </div>
          )}

          {/* Tipo: scale_detect — grabación con detección de escala */}
          {step.type === 'scale_detect' && <AudioFeedback lesson={lesson} exercise={step} />}

          {/* Tipo: exercise — cronómetro opcional + botón completar */}
          {step.type === 'exercise' && !done && (
            <div>
              {!started ? (
                <div style={{ display: 'flex', gap: 8 }}>
                  {step.duration && (
                    <button onClick={startTimer} style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${C.gold}`, background: C.gold + '22', color: C.gold, cursor: 'pointer', fontFamily: F.serif, fontSize: 13 }}>
                      ⏱ Iniciar ({step.duration}s)
                    </button>
                  )}
                  <button onClick={onComplete} style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${C.green}`, background: C.green + '22', color: C.greenBr, cursor: 'pointer', fontFamily: F.serif, fontSize: 13 }}>
                    ✓ Completado
                  </button>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '16px', background: C.card, borderRadius: 10, fontSize: 32, fontFamily: F.mono, color: C.gold }}>{seconds}s</div>
              )}
            </div>
          )}

          {/* Tipo: quiz_abc — pregunta con opción múltiple */}
          {step.type === 'quiz_abc' && (
            <QuizAbc step={step} onComplete={onComplete} done={done} />
          )}

          {/* Tipos pasivos: info, theory, fingering — botón completar */}
          {(step.type === 'theory' || step.type === 'info' || step.type === 'fingering') && !done && (
            <button onClick={onComplete} style={{ padding: '8px 18px', borderRadius: 8, border: `1px solid ${C.green}`, background: C.green + '22', color: C.greenBr, cursor: 'pointer', fontFamily: F.serif, fontSize: 13 }}>
              ✓ Entendido
            </button>
          )}

          {done && step.type !== 'scale_detect' && step.type !== 'quiz_abc' && (
            <div style={{ fontSize: 13, color: C.greenBr, fontFamily: F.serif }}>✓ Práctica completada</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function LessonView({ lesson, onBack }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('theory');
  const [doneSteps, setDoneSteps] = useState({});
  const [reloadKey, setReloadKey] = useState(0);
  const [showEditor, setShowEditor] = useState(false);
  const { getStatus, update } = useProgress();

  const user = getUser();
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!lesson?.slug) return;
    setLoading(true);
    fetch(`${API}/lessons/${lesson.slug}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('saxo_token')}` }
    })
      .then(r => r.json())
      .then(setDetail)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [lesson, reloadKey]);

  const data = detail || lesson;
  const status = getStatus(lesson?.id);
  const contentBlocks = parseField(data?.content);
  const practiceSteps = parseField(data?.practice);
  const tips = parseField(data?.tips);
  const reviewQuestions = parseField(data?.review_questions);

  const markStepDone = (idx) => setDoneSteps(prev => ({ ...prev, [idx]: true }));
  const completedCount = Object.values(doneSteps).filter(Boolean).length;
  const progress = practiceSteps.length > 0 ? Math.round((completedCount / practiceSteps.length) * 100) : 0;

  const markComplete = async () => { await update(lesson.id, 'completed', 100); };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: C.muted, fontFamily: F.body }}>Cargando lección...</div>
    </div>
  );

  const TABS = [
    { id: 'theory', label: 'Teoría' },
    { id: 'practice', label: 'Práctica' },
    { id: 'tips', label: 'Consejos' },
    { id: 'review', label: 'Repaso' },
    { id: 'feedback', label: '🎙 Grabación' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: C.bg, animation: 'fadeIn 0.3s ease' }}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fadeSlideIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: '12px 22px', display: 'flex', alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 100 }}>
        <button onClick={onBack} style={{ background: 'transparent', border: `1px solid ${C.border}`, borderRadius: 7, padding: '5px 12px', color: C.muted, cursor: 'pointer', fontFamily: F.body, fontSize: 12, flexShrink: 0 }}>
          ← Volver
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: F.serif, color: C.gold, fontSize: 15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{data.icon} {data.title}</div>
          {data.subtitle && <div style={{ fontSize: 11, color: C.muted, fontFamily: F.body, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{data.subtitle}</div>}
        </div>
        {isAdmin && (
          <button onClick={() => setShowEditor(true)} style={{
            padding: '6px 14px', borderRadius: 8,
            border: `1px solid ${C.gold}`, background: C.gold + '11',
            color: C.gold, cursor: 'pointer', fontFamily: F.serif, fontSize: 12, flexShrink: 0,
          }}>✏️ Editar</button>
        )}
        {status !== 'completed' && progress === 100 && (
          <button onClick={markComplete} style={{ padding: '6px 14px', borderRadius: 8, border: `1px solid ${C.green}`, background: C.green + '22', color: C.greenBr, cursor: 'pointer', fontFamily: F.serif, fontSize: 12, flexShrink: 0 }}>
            ✓ Completar
          </button>
        )}
      </div>

      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: '8px 22px', display: 'flex', gap: 10 }}>
        <div style={{ flex: 1 }}><Tuner compact /></div>
        <div style={{ flex: 1 }}><Metronome compact /></div>
      </div>

      {tab === 'practice' && practiceSteps.length > 0 && (
        <div style={{ background: C.surface, padding: '8px 22px', borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 11, color: C.muted, fontFamily: F.mono }}>Progreso de práctica</span>
            <span style={{ fontSize: 11, color: C.gold, fontFamily: F.mono }}>{progress}%</span>
          </div>
          <div style={{ height: 4, background: C.border, borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: `linear-gradient(90deg,${C.gold},${C.goldBr})`, transition: 'width 0.5s ease', borderRadius: 2 }} />
          </div>
        </div>
      )}

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '24px 20px' }}>
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: C.surface, borderRadius: 10, padding: 4, border: `1px solid ${C.border}` }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{ flex: 1, padding: '8px 4px', borderRadius: 7, border: 'none', background: tab === t.id ? C.card : 'transparent', color: tab === t.id ? C.gold : C.muted, cursor: 'pointer', fontFamily: F.serif, fontSize: 12, transition: 'all 0.25s' }}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'theory' && (
          <div style={{ animation: 'fadeSlideIn 0.3s ease' }}>
            {contentBlocks.length > 0
              ? contentBlocks.map((block, i) => <TheoryBlock key={i} block={block} />)
              : <div style={{ textAlign: 'center', color: C.muted, fontFamily: F.body, padding: 40 }}>Contenido no disponible.</div>
            }
          </div>
        )}

        {tab === 'practice' && (
          <div style={{ animation: 'fadeSlideIn 0.3s ease' }}>
            {practiceSteps.length > 0
              ? practiceSteps.map((step, i) => (
                  <PracticeItem key={i} step={step} idx={i} lesson={data} onComplete={() => markStepDone(i)} done={!!doneSteps[i]} />
                ))
              : <div style={{ textAlign: 'center', color: C.muted, fontFamily: F.body, padding: 40 }}>No hay prácticas en esta lección.</div>
            }
          </div>
        )}

        {tab === 'tips' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, animation: 'fadeSlideIn 0.3s ease' }}>
            {tips.length > 0
              ? tips.map((tip, i) => (
                  <div key={i} style={{ background: C.gold + '11', border: `1px solid ${C.gold}33`, borderRadius: 10, padding: '12px 16px', display: 'flex', gap: 10 }}>
                    <span style={{ color: C.gold, flexShrink: 0 }}>✦</span>
                    <div style={{ fontFamily: F.body, color: C.text, fontSize: 13, lineHeight: 1.7 }}>{tip}</div>
                  </div>
                ))
              : <div style={{ textAlign: 'center', color: C.muted, fontFamily: F.body, padding: 40 }}>No hay consejos disponibles.</div>
            }
          </div>
        )}

        {tab === 'review' && (
          <div style={{ animation: 'fadeSlideIn 0.3s ease' }}>
            <ReviewTab questions={reviewQuestions} lessonTitle={data?.title} />
          </div>
        )}

        {tab === 'feedback' && (
          <div style={{ animation: 'fadeSlideIn 0.3s ease' }}>
            <AudioFeedback lesson={data} />
          </div>
        )}
      </div>

      {showEditor && isAdmin && (
        <LessonEditor
          lessonSlug={lesson.slug}
          onClose={() => setShowEditor(false)}
          onSaved={() => { setReloadKey(k => k + 1); }}
        />
      )}
    </div>
  );
}
