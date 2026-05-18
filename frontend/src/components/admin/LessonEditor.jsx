import { useState, useEffect } from 'react';
import { C, F } from '../../utils/theme';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
function getToken() { return localStorage.getItem('saxo_token'); }

// Notas disponibles para diagrama de digitación
const FINGERING_NOTES = [
  // Graves
  'Sib3', 'Si3', 'Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#',
  // Medios
  'Sol', 'Sol#', 'La', 'Sib', 'Si',
  // Medios-agudos
  'Do5', 'Do#5', 'Re5', 'Re#5',
  // Agudos
  'Mi5', 'Fa5', 'Fa#5', 'Sol5', 'Sol#5', 'La5', 'Sib5', 'Si5', 'Do6',
];

// Tipos de práctica disponibles
const PRACTICE_TYPES = [
  { id: 'info',         label: 'ℹ️ Información / Teoría',     desc: 'Solo lectura, el estudiante marca como entendido.' },
  { id: 'exercise',     label: '⏱ Ejercicio con cronómetro',  desc: 'Tiene un tiempo de práctica en segundos.' },
  { id: 'fingering',    label: '🖐 Digitación',                desc: 'Muestra el diagrama de digitación de una nota.' },
  { id: 'scale_detect', label: '🎙 Detección de escala',       desc: 'Graba al estudiante y detecta las notas que tocó.' },
  { id: 'quiz_abc',     label: '📝 Quiz ABC',                  desc: 'Pregunta de opción múltiple (2 a 4 opciones).' },
];

export default function LessonEditor({ lessonSlug, onClose, onSaved }) {
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState('meta'); // meta | content | practice | tips

  useEffect(() => {
    if (!lessonSlug) return;
    setLoading(true);
    fetch(`${API}/lessons/${lessonSlug}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then(r => r.json())
      .then(data => {
        setLesson({
          ...data,
          content: parseField(data.content),
          practice: parseField(data.practice),
          tips: parseField(data.tips),
          review_questions: parseField(data.review_questions),
        });
        setLoading(false);
      })
      .catch(() => { setMsg('No se pudo cargar la lección'); setLoading(false); });
  }, [lessonSlug]);

  const updateField = (k, v) => setLesson(prev => ({ ...prev, [k]: v }));

  // ---------- CONTENT ----------
  const addBlock = (type) => setLesson(p => ({ ...p, content: [...(p.content || []), newBlockOf(type)] }));
  const removeBlock = idx => setLesson(p => ({ ...p, content: p.content.filter((_, i) => i !== idx) }));
  const moveBlock = (idx, dir) => setLesson(p => {
    const arr = [...p.content]; const j = idx + dir;
    if (j < 0 || j >= arr.length) return p;
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    return { ...p, content: arr };
  });
  const updateBlock = (idx, patch) => setLesson(p => {
    const arr = [...p.content]; arr[idx] = { ...arr[idx], ...patch };
    return { ...p, content: arr };
  });

  // ---------- PRACTICE ----------
  const addPractice = (type) => setLesson(p => ({ ...p, practice: [...(p.practice || []), newPracticeOf(type)] }));
  const removePractice = idx => setLesson(p => ({ ...p, practice: p.practice.filter((_, i) => i !== idx) }));
  const movePractice = (idx, dir) => setLesson(p => {
    const arr = [...p.practice]; const j = idx + dir;
    if (j < 0 || j >= arr.length) return p;
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    return { ...p, practice: arr };
  });
  const updatePractice = (idx, patch) => setLesson(p => {
    const arr = [...p.practice]; arr[idx] = { ...arr[idx], ...patch };
    return { ...p, practice: arr };
  });

  // ---------- TIPS ----------
  const addTip = () => setLesson(p => ({ ...p, tips: [...(p.tips || []), ''] }));
  const updateTip = (idx, v) => setLesson(p => {
    const arr = [...(p.tips || [])]; arr[idx] = v;
    return { ...p, tips: arr };
  });
  const removeTip = idx => setLesson(p => ({ ...p, tips: (p.tips || []).filter((_, i) => i !== idx) }));

  // ---------- REVIEW QUESTIONS ----------
  const REVIEW_TYPES = [
    { id: 'open', label: '✏️ Respuesta abierta', desc: 'El estudiante escribe y la IA evalúa.' },
    { id: 'flashcard', label: '🃏 Flashcard', desc: 'El estudiante piensa y luego revela la respuesta.' },
    { id: 'quiz_abc', label: '📝 Quiz ABC', desc: 'Pregunta de opción múltiple.' },
  ];
  const addReview = (type) => {
    const base = { type, question: '' };
    if (type === 'quiz_abc') {
      base.options = ['', ''];
      base.correct = 0;
      base.explanation = '';
    }
    setLesson(p => ({ ...p, review_questions: [...(p.review_questions || []), base] }));
  };
  const updateReview = (idx, patch) => setLesson(p => {
    const arr = [...(p.review_questions || [])];
    if (typeof patch === 'string') {
      // Backwards compat: si es string puro, convertir a objeto
      arr[idx] = typeof arr[idx] === 'object' ? { ...arr[idx], question: patch } : { type: 'open', question: patch };
    } else {
      arr[idx] = { ...(typeof arr[idx] === 'object' ? arr[idx] : { type: 'open', question: arr[idx] }), ...patch };
    }
    return { ...p, review_questions: arr };
  });
  const removeReview = idx => setLesson(p => ({ ...p, review_questions: (p.review_questions || []).filter((_, i) => i !== idx) }));
  const moveReview = (idx, dir) => setLesson(p => {
    const arr = [...(p.review_questions || [])]; const j = idx + dir;
    if (j < 0 || j >= arr.length) return p;
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    return { ...p, review_questions: arr };
  });

  // ---------- UPLOAD IMAGES ----------
  const uploadImageGeneric = async (file, onSuccess) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const resp = await fetch(`${API}/lessons/upload-image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.detail || 'Error subiendo imagen');
      }
      const data = await resp.json();
      onSuccess(data.id);
      setMsg('✅ Imagen subida.');
    } catch (e) {
      setMsg('❌ ' + (e.message || 'Error al subir'));
    }
  };
  const uploadImageForBlock = (file, idx) => uploadImageGeneric(file, (id) => updateBlock(idx, { src: id }));
  const uploadImageForPractice = (file, idx) => uploadImageGeneric(file, (id) => updatePractice(idx, { illus: id }));

  // ---------- GUARDAR ----------
  const save = async () => {
    if (!lesson) return;
    setSaving(true); setMsg('');
    try {
      const payload = {
        title: lesson.title,
        subtitle: lesson.subtitle,
        description: lesson.description,
        icon: lesson.icon,
        ai_context: lesson.ai_context,
        content: lesson.content,
        practice: lesson.practice,
        tips: (lesson.tips || []).filter(t => t && t.trim()),
        review_questions: (lesson.review_questions || []).filter(q => q && q.trim()),
      };
      const resp = await fetch(`${API}/lessons/${lessonSlug}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(payload),
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.detail || `Error ${resp.status}`);
      }
      setMsg('✅ Lección guardada correctamente.');
      if (onSaved) onSaved();
    } catch (e) {
      setMsg('❌ ' + (e.message || 'Error al guardar'));
    }
    setSaving(false);
  };

  if (loading) {
    return <div style={modalBg}><div style={{ ...modalBox, padding: 40, textAlign: 'center', color: C.muted }}>Cargando lección...</div></div>;
  }
  if (!lesson) {
    return (
      <div style={modalBg}>
        <div style={{ ...modalBox, padding: 30 }}>
          <div style={{ color: C.redBr, fontFamily: F.body, marginBottom: 14 }}>No se pudo cargar la lección.</div>
          <button onClick={onClose} style={btnSecondary}>Cerrar</button>
        </div>
      </div>
    );
  }

  return (
    <div style={modalBg} onClick={onClose}>
      <div style={modalBox} onClick={e => e.stopPropagation()}>
        <div style={{
          padding: '14px 22px', borderBottom: `1px solid ${C.border}`,
          display: 'flex', alignItems: 'center', gap: 14,
          position: 'sticky', top: 0, background: C.surface, zIndex: 10,
        }}>
          <div style={{ fontFamily: F.serif, color: C.goldBr, fontSize: 16, flex: 1 }}>
            ✏️ Editor de lección: <span style={{ color: C.text }}>{lesson.title}</span>
          </div>
          <button onClick={save} disabled={saving} style={{
            padding: '7px 18px', borderRadius: 8,
            border: `1px solid ${C.green}`, background: C.green + '22',
            color: C.greenBr, cursor: saving ? 'default' : 'pointer',
            fontFamily: F.serif, fontSize: 13, opacity: saving ? 0.6 : 1,
          }}>
            {saving ? 'Guardando…' : '💾 Guardar'}
          </button>
          <button onClick={onClose} style={{
            padding: '6px 12px', borderRadius: 8,
            border: `1px solid ${C.border}`, background: 'transparent',
            color: C.muted, cursor: 'pointer', fontFamily: F.body, fontSize: 12,
          }}>Cerrar</button>
        </div>

        {msg && (
          <div style={{
            margin: '10px 22px', padding: '8px 14px', borderRadius: 8,
            background: msg.startsWith('✅') ? C.green + '22' : C.red + '22',
            color: msg.startsWith('✅') ? C.greenBr : C.redBr,
            fontFamily: F.body, fontSize: 13,
          }}>{msg}</div>
        )}

        <div style={{ display: 'flex', gap: 4, padding: '12px 22px', borderBottom: `1px solid ${C.border}`, flexWrap: 'wrap' }}>
          {[
            { id: 'meta', label: 'Información' },
            { id: 'content', label: 'Teoría' },
            { id: 'practice', label: 'Práctica' },
            { id: 'tips', label: 'Consejos' },
            { id: 'review', label: 'Repaso' },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: '6px 14px', borderRadius: 7,
              border: `1px solid ${tab === t.id ? C.gold : C.border}`,
              background: tab === t.id ? C.gold + '22' : 'transparent',
              color: tab === t.id ? C.gold : C.muted,
              fontFamily: F.serif, fontSize: 12, cursor: 'pointer',
            }}>{t.label}</button>
          ))}
        </div>

        <div style={{ padding: '18px 22px', maxHeight: 'calc(90vh - 200px)', overflowY: 'auto' }}>
          {tab === 'meta' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Field label="Título" value={lesson.title || ''} onChange={v => updateField('title', v)} />
              <Field label="Subtítulo" value={lesson.subtitle || ''} onChange={v => updateField('subtitle', v)} />
              <Field label="Icono (emoji)" value={lesson.icon || ''} onChange={v => updateField('icon', v)} />
              <FieldArea label="Descripción" value={lesson.description || ''} onChange={v => updateField('description', v)} />
              <FieldArea label="Contexto para la IA (no visible al usuario)" value={lesson.ai_context || ''} onChange={v => updateField('ai_context', v)} />
            </div>
          )}

          {tab === 'content' && (
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                <span style={{ fontSize: 11, color: C.muted, fontFamily: F.mono, alignSelf: 'center', marginRight: 6 }}>
                  AGREGAR:
                </span>
                {[
                  { t: 'h1', label: 'Título grande' },
                  { t: 'h2', label: 'Subtítulo' },
                  { t: 'p', label: 'Párrafo' },
                  { t: 'tip', label: '💡 Tip' },
                  { t: 'steps', label: 'Lista numerada' },
                  { t: 'image', label: '🖼 Imagen' },
                ].map(b => (
                  <button key={b.t} onClick={() => addBlock(b.t)} style={btnAdd}>+ {b.label}</button>
                ))}
              </div>

              {(lesson.content || []).length === 0 && (
                <div style={emptyMsg}>No hay bloques. Empieza agregando uno arriba.</div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(lesson.content || []).map((block, idx) => (
                  <BlockEditor
                    key={idx} block={block} idx={idx} total={lesson.content.length}
                    onChange={(patch) => updateBlock(idx, patch)}
                    onRemove={() => removeBlock(idx)}
                    onMove={(dir) => moveBlock(idx, dir)}
                    onUploadImage={(file) => uploadImageForBlock(file, idx)}
                  />
                ))}
              </div>
            </div>
          )}

          {tab === 'practice' && (
            <div>
              <div style={{ fontSize: 12, color: C.muted, fontFamily: F.body, marginBottom: 12, lineHeight: 1.6 }}>
                Cada práctica tiene un tipo, un título y un texto. Agrega tantas como quieras.
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                <span style={{ fontSize: 11, color: C.muted, fontFamily: F.mono, alignSelf: 'center', marginRight: 6 }}>
                  AGREGAR PRÁCTICA:
                </span>
                {PRACTICE_TYPES.map(t => (
                  <button key={t.id} onClick={() => addPractice(t.id)} title={t.desc} style={btnAdd}>
                    + {t.label}
                  </button>
                ))}
              </div>

              {(lesson.practice || []).length === 0 && (
                <div style={emptyMsg}>No hay prácticas. Agrega la primera con los botones de arriba.</div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(lesson.practice || []).map((p, idx) => (
                  <PracticeEditor
                    key={idx} practice={p} idx={idx} total={lesson.practice.length}
                    onChange={(patch) => updatePractice(idx, patch)}
                    onRemove={() => removePractice(idx)}
                    onMove={(dir) => movePractice(idx, dir)}
                    onUploadImage={(file) => uploadImageForPractice(file, idx)}
                  />
                ))}
              </div>
            </div>
          )}

          {tab === 'tips' && (
            <div>
              <button onClick={addTip} style={{ ...btnAdd, marginBottom: 14 }}>+ Agregar consejo</button>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(lesson.tips || []).map((tip, i) => (
                  <div key={i} style={{
                    background: C.surface, borderRadius: 8, border: `1px solid ${C.border}`,
                    padding: 10, display: 'flex', gap: 8, alignItems: 'flex-start',
                  }}>
                    <textarea
                      value={tip}
                      onChange={e => updateTip(i, e.target.value)}
                      placeholder="Escribe el consejo..."
                      style={textarea(50)}
                    />
                    <button onClick={() => removeTip(i)} style={btnDelete} title="Eliminar">×</button>
                  </div>
                ))}
                {(lesson.tips || []).length === 0 && (
                  <div style={emptyMsg}>Sin consejos. Agrega el primero con el botón de arriba.</div>
                )}
              </div>
            </div>
          )}

          {tab === 'review' && (
            <div>
              <div style={{ fontSize: 12, color: C.muted, fontFamily: F.body, marginBottom: 12, lineHeight: 1.6 }}>
                Preguntas de repaso para el estudiante. Puedes mezclar respuesta abierta, flashcard y quiz ABC.
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                <span style={{ fontSize: 11, color: C.muted, fontFamily: F.mono, alignSelf: 'center', marginRight: 6 }}>
                  AGREGAR:
                </span>
                {REVIEW_TYPES.map(t => (
                  <button key={t.id} onClick={() => addReview(t.id)} title={t.desc} style={btnAdd}>
                    + {t.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(lesson.review_questions || []).map((q, i) => {
                  // Normalizar: strings viejos → objeto
                  const item = typeof q === 'object' ? q : { type: 'open', question: q || '' };
                  const typeLabel = REVIEW_TYPES.find(t => t.id === item.type)?.label || '✏️ Respuesta abierta';
                  return (
                    <div key={i} style={{
                      background: C.surface, borderRadius: 8, border: `1px solid ${C.border}`, padding: 12,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                        <span style={{
                          fontSize: 10, color: C.gold, fontFamily: F.mono,
                          background: C.gold + '22', padding: '3px 8px', borderRadius: 4,
                          letterSpacing: 1,
                        }}>Repaso #{i + 1}</span>
                        <span style={{ fontSize: 11, color: C.muted, fontFamily: F.body }}>{typeLabel}</span>
                        <div style={{ flex: 1 }} />
                        <button onClick={() => moveReview(i, -1)} disabled={i === 0} style={btnIcon} title="Subir">↑</button>
                        <button onClick={() => moveReview(i, 1)} disabled={i === (lesson.review_questions || []).length - 1} style={btnIcon} title="Bajar">↓</button>
                        <button onClick={() => removeReview(i)} style={btnDelete} title="Eliminar">×</button>
                      </div>

                      <textarea
                        value={item.question || ''}
                        onChange={e => updateReview(i, { question: e.target.value })}
                        placeholder="Escribe la pregunta..."
                        style={textarea(50)}
                      />

                      {item.type === 'quiz_abc' && (
                        <div style={{
                          background: C.card, border: `1px solid ${C.gold}33`,
                          borderRadius: 8, padding: 12, marginTop: 8,
                          display: 'flex', flexDirection: 'column', gap: 8,
                        }}>
                          <label style={lbl}>Opciones (marca la correcta con el círculo)</label>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {(item.options || []).map((opt, j) => (
                              <div key={j} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <button
                                  onClick={() => updateReview(i, { correct: j })}
                                  title="Marcar como correcta"
                                  style={{
                                    width: 28, height: 28, borderRadius: '50%',
                                    border: `2px solid ${j === (item.correct || 0) ? C.greenBr : C.border}`,
                                    background: j === (item.correct || 0) ? C.green + '33' : C.surface,
                                    color: j === (item.correct || 0) ? C.greenBr : C.muted,
                                    cursor: 'pointer', fontFamily: F.serif, fontSize: 12,
                                    fontWeight: 700, flexShrink: 0,
                                  }}
                                >{String.fromCharCode(65 + j)}</button>
                                <input
                                  value={opt}
                                  onChange={e => {
                                    const opts = [...(item.options || [])]; opts[j] = e.target.value;
                                    updateReview(i, { options: opts });
                                  }}
                                  placeholder={`Opción ${String.fromCharCode(65 + j)}`}
                                  style={{ ...input, flex: 1 }}
                                />
                                {(item.options || []).length > 2 && (
                                  <button onClick={() => {
                                    const opts = (item.options || []).filter((_, k) => k !== j);
                                    let newCorrect = item.correct || 0;
                                    if (j === newCorrect) newCorrect = 0;
                                    else if (j < newCorrect) newCorrect -= 1;
                                    updateReview(i, { options: opts, correct: newCorrect });
                                  }} style={btnDeleteSmall} title="Quitar">×</button>
                                )}
                              </div>
                            ))}
                          </div>
                          {(item.options || []).length < 4 && (
                            <button onClick={() => updateReview(i, { options: [...(item.options || []), ''] })} style={{ ...btnAdd, marginTop: 4 }}>+ Agregar opción</button>
                          )}
                          <textarea
                            value={item.explanation || ''}
                            onChange={e => updateReview(i, { explanation: e.target.value })}
                            placeholder="Explicación (opcional, se muestra al responder)"
                            style={textarea(40)}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
                {(lesson.review_questions || []).length === 0 && (
                  <div style={emptyMsg}>Sin preguntas de repaso. Agrega la primera con los botones de arriba.</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================== Editor de práctica ==============================
function PracticeEditor({ practice, idx, total, onChange, onRemove, onMove, onUploadImage }) {
  const typeInfo = PRACTICE_TYPES.find(t => t.id === practice.type) || PRACTICE_TYPES[0];

  return (
    <div style={{ background: C.surface, borderRadius: 8, border: `1px solid ${C.border}`, padding: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span style={{
          fontSize: 10, color: C.gold, fontFamily: F.mono,
          background: C.gold + '22', padding: '3px 8px', borderRadius: 4,
          letterSpacing: 1, textTransform: 'uppercase',
        }}>Práctica #{idx + 1}</span>
        <select
          value={practice.type || 'info'}
          onChange={e => onChange({ type: e.target.value })}
          style={{
            background: C.card, border: `1px solid ${C.border}`,
            borderRadius: 6, padding: '4px 8px', color: C.text,
            fontFamily: F.body, fontSize: 12, outline: 'none',
          }}
        >
          {PRACTICE_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
        <div style={{ flex: 1, fontSize: 11, color: C.muted, fontFamily: F.body }}>
          {typeInfo.desc}
        </div>
        <button onClick={() => onMove(-1)} disabled={idx === 0} style={btnIcon} title="Subir">↑</button>
        <button onClick={() => onMove(1)} disabled={idx === total - 1} style={btnIcon} title="Bajar">↓</button>
        <button onClick={onRemove} style={btnDelete} title="Eliminar">×</button>
      </div>

      {/* Campos comunes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Field
          label="Título de la práctica"
          value={practice.title || ''}
          onChange={v => onChange({ title: v })}
        />
        <Field
          label="Subtítulo (opcional)"
          value={practice.subtitle || ''}
          onChange={v => onChange({ subtitle: v })}
        />

        {/* Texto: NO se muestra en quiz_abc, sí en los demás */}
        {practice.type !== 'quiz_abc' && (
          <FieldArea
            label="Texto / instrucciones"
            value={practice.text || ''}
            onChange={v => onChange({ text: v })}
          />
        )}

        {/* Imagen opcional para todos los tipos */}
        <div>
          <label style={lbl}>Imagen ilustrativa (opcional)</label>
          <div style={{
            padding: 10, background: C.card, borderRadius: 7,
            border: `1px dashed ${C.gold}44`,
          }}>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => onUploadImage(e.target.files[0])}
              style={{ color: C.text, fontFamily: F.body, fontSize: 12 }}
            />
            {practice.illus && (
              <div style={{ marginTop: 6, fontSize: 11, color: C.greenBr, fontFamily: F.mono }}>
                ✓ Imagen actual: {String(practice.illus).slice(0, 20)}…
                <button
                  onClick={() => onChange({ illus: '' })}
                  style={{ ...btnIcon, marginLeft: 8 }}
                >Quitar</button>
              </div>
            )}
          </div>
        </div>

        {/* Campos específicos según el tipo */}
        {practice.type === 'exercise' && (
          <Field
            label="Duración del cronómetro (segundos)"
            type="number"
            value={practice.duration || ''}
            onChange={v => onChange({ duration: v ? parseInt(v) : null })}
          />
        )}

        {practice.type === 'fingering' && (
          <div>
            <label style={lbl}>Notas para mostrar digitación (selecciona una o varias)</label>
            <div style={{
              display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6,
              background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: 8,
              maxHeight: 180, overflowY: 'auto',
            }}>
              {FINGERING_NOTES.map(n => {
                const notes = Array.isArray(practice.fingerNotes) ? practice.fingerNotes
                  : practice.fingerNote ? [practice.fingerNote] : [];
                const active = notes.includes(n);
                return (
                  <button key={n} onClick={() => {
                    let updated;
                    if (active) {
                      updated = notes.filter(x => x !== n);
                    } else {
                      updated = [...notes, n];
                    }
                    onChange({ fingerNotes: updated, fingerNote: updated[0] || 'Sol' });
                  }} style={{
                    padding: '4px 10px', borderRadius: 6, fontSize: 11, fontFamily: F.mono,
                    border: `1px solid ${active ? C.gold : C.border}`,
                    background: active ? C.gold + '33' : C.surface,
                    color: active ? C.goldBr : C.muted,
                    cursor: 'pointer', transition: 'all 0.15s',
                  }}>{n}</button>
                );
              })}
            </div>
            {(() => {
              const notes = Array.isArray(practice.fingerNotes) ? practice.fingerNotes
                : practice.fingerNote ? [practice.fingerNote] : [];
              return notes.length > 0 && (
                <div style={{ marginTop: 8, fontSize: 11, color: C.gold, fontFamily: F.body }}>
                  Seleccionadas ({notes.length}): {notes.join(', ')}
                </div>
              );
            })()}
          </div>
        )}

        {practice.type === 'scale_detect' && (
          <>
            <ScaleField
              scale={practice.scale}
              onChange={newScale => onChange({ scale: newScale })}
            />
            <FieldArea
              label="Contexto para la IA (opcional). Ej: 'Evalúa la improvisación usando la escala de blues de Sol' o 'Verifica que toque la escala de Do mayor con buen legato'"
              value={practice.ai_feedback_context || ''}
              onChange={v => onChange({ ai_feedback_context: v })}
            />
            <Field
              label="BPM (opcional)"
              type="number"
              value={practice.bpm || ''}
              onChange={v => onChange({ bpm: v ? parseInt(v) : null })}
            />
          </>
        )}

        {practice.type === 'quiz_abc' && (
          <QuizEditor practice={practice} onChange={onChange} />
        )}
      </div>
    </div>
  );
}

// ============================== Editor de Quiz ABC ==============================
function QuizEditor({ practice, onChange }) {
  const options = Array.isArray(practice.options) ? practice.options : [];
  const correct = typeof practice.correct === 'number' ? practice.correct : 0;

  const addOption = () => {
    if (options.length >= 4) return;
    onChange({ options: [...options, ''] });
  };
  const removeOption = (i) => {
    const next = options.filter((_, j) => j !== i);
    let newCorrect = correct;
    if (i === correct) newCorrect = 0;
    else if (i < correct) newCorrect = correct - 1;
    onChange({ options: next, correct: newCorrect });
  };
  const updateOption = (i, v) => {
    const next = [...options]; next[i] = v;
    onChange({ options: next });
  };

  return (
    <div style={{
      background: C.card, border: `1px solid ${C.gold}33`,
      borderRadius: 8, padding: 12, display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      <FieldArea
        label="Pregunta del quiz"
        value={practice.question || ''}
        onChange={v => onChange({ question: v })}
      />

      <div>
        <label style={lbl}>Opciones (marca la correcta con el círculo de la izquierda)</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {options.map((opt, i) => (
            <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button
                onClick={() => onChange({ correct: i })}
                title="Marcar como correcta"
                style={{
                  width: 28, height: 28, borderRadius: '50%',
                  border: `2px solid ${i === correct ? C.greenBr : C.border}`,
                  background: i === correct ? C.green + '33' : C.surface,
                  color: i === correct ? C.greenBr : C.muted,
                  cursor: 'pointer', fontFamily: F.serif, fontSize: 12,
                  fontWeight: 700, flexShrink: 0,
                }}
              >{String.fromCharCode(65 + i)}</button>
              <input
                value={opt}
                onChange={e => updateOption(i, e.target.value)}
                placeholder={`Opción ${String.fromCharCode(65 + i)}`}
                style={{ ...input, flex: 1 }}
              />
              {options.length > 2 && (
                <button onClick={() => removeOption(i)} style={btnDeleteSmall} title="Quitar">×</button>
              )}
            </div>
          ))}
        </div>
        {options.length < 4 && (
          <button onClick={addOption} style={{ ...btnAdd, marginTop: 8 }}>+ Agregar opción</button>
        )}
        {options.length < 2 && (
          <div style={{ fontSize: 11, color: C.redBr, fontFamily: F.body, marginTop: 6 }}>
            Necesitas al menos 2 opciones.
          </div>
        )}
      </div>

      <FieldArea
        label="Explicación (opcional, se muestra al responder)"
        value={practice.explanation || ''}
        onChange={v => onChange({ explanation: v })}
      />
    </div>
  );
}

// ============================== Bloques de teoría ==============================
function BlockEditor({ block, idx, total, onChange, onRemove, onMove, onUploadImage }) {
  const labels = { h1: 'Título grande', h2: 'Subtítulo', p: 'Párrafo', tip: '💡 Tip', steps: 'Lista numerada', image: '🖼 Imagen' };
  return (
    <div style={{ background: C.surface, borderRadius: 8, border: `1px solid ${C.border}`, padding: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{
          fontSize: 10, color: C.gold, fontFamily: F.mono,
          background: C.gold + '22', padding: '3px 8px', borderRadius: 4,
          letterSpacing: 1, textTransform: 'uppercase',
        }}>{labels[block.t] || block.t}</span>
        <div style={{ flex: 1 }} />
        <button onClick={() => onMove(-1)} disabled={idx === 0} style={btnIcon} title="Subir">↑</button>
        <button onClick={() => onMove(1)} disabled={idx === total - 1} style={btnIcon} title="Bajar">↓</button>
        <button onClick={onRemove} style={btnDelete} title="Eliminar">×</button>
      </div>

      {(block.t === 'h1' || block.t === 'h2' || block.t === 'p' || block.t === 'tip') && (
        <textarea
          value={block.c || ''}
          onChange={e => onChange({ c: e.target.value })}
          placeholder={block.t === 'p' ? 'Escribe el párrafo...' : 'Escribe el texto...'}
          style={textarea(block.t === 'p' ? 80 : 50)}
        />
      )}

      {block.t === 'steps' && (
        <div>
          {(block.items || []).map((it, i) => (
            <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
              <span style={{
                width: 22, height: 22, borderRadius: '50%',
                background: C.gold + '22', display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: C.gold, fontSize: 11, fontFamily: F.mono, flexShrink: 0,
              }}>{i + 1}</span>
              <input
                value={it}
                onChange={e => {
                  const items = [...block.items]; items[i] = e.target.value;
                  onChange({ items });
                }}
                placeholder={`Paso ${i + 1}`}
                style={{ ...input, flex: 1 }}
              />
              <button
                onClick={() => onChange({ items: block.items.filter((_, j) => j !== i) })}
                style={btnDeleteSmall} title="Quitar"
              >×</button>
            </div>
          ))}
          <button onClick={() => onChange({ items: [...(block.items || []), ''] })} style={btnAdd}>+ Paso</button>
        </div>
      )}

      {block.t === 'image' && (
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
            <input
              type="file" accept="image/*"
              onChange={(e) => onUploadImage(e.target.files[0])}
              style={{ color: C.text, fontFamily: F.body, fontSize: 12, flex: 1 }}
            />
          </div>
          {block.src && (
            <div style={{ fontSize: 11, color: C.greenBr, fontFamily: F.mono, marginBottom: 6 }}>
              ✓ Imagen ID: {String(block.src).slice(0, 16)}…
            </div>
          )}
          <input
            value={block.caption || ''}
            onChange={e => onChange({ caption: e.target.value })}
            placeholder="Pie de imagen (opcional)"
            style={input}
          />
        </div>
      )}
    </div>
  );
}

// ============================== Helpers ==============================
function parseField(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try { return JSON.parse(val); } catch { return []; }
  }
  return [];
}

function newBlockOf(type) {
  if (type === 'h1' || type === 'h2' || type === 'p' || type === 'tip') return { t: type, c: '' };
  if (type === 'image') return { t: 'image', src: '', caption: '' };
  if (type === 'steps') return { t: 'steps', items: [''] };
  return { t: 'p', c: '' };
}

function newPracticeOf(type) {
  const base = { type, title: 'Nueva práctica', text: '' };
  if (type === 'exercise')     return { ...base, duration: 60 };
  if (type === 'fingering')    return { ...base, fingerNotes: [], fingerNote: 'Sol' };
  if (type === 'scale_detect') return { ...base, scale: [], bpm: null };
  if (type === 'quiz_abc') {
    return {
      type: 'quiz_abc',
      title: 'Nuevo quiz',
      question: '',
      options: ['', ''],
      correct: 0,
      explanation: '',
    };
  }
  return base;
}

function ScaleField({ scale, onChange }) {
  const [text, setText] = useState(Array.isArray(scale) ? scale.join(', ') : (scale || ''));
  const parse = () => onChange(text.split(',').map(s => s.trim()).filter(Boolean));
  // Sync if parent changes scale externally
  useEffect(() => {
    const ext = Array.isArray(scale) ? scale.join(', ') : (scale || '');
    setText(ext);
  }, [JSON.stringify(scale)]);
  return (
    <div>
      <label style={lbl}>Secuencia de notas esperadas (separadas por coma. Ej: Do, Re, Mi, Fa)</label>
      <input
        type="text"
        value={text}
        onChange={e => setText(e.target.value)}
        onBlur={parse}
        onKeyDown={e => { if (e.key === 'Enter') parse(); }}
        style={input}
        placeholder="Do, Re, Mi, Fa, Sol, La, Si"
      />
      {Array.isArray(scale) && scale.length > 0 && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
          {scale.map((n, i) => (
            <span key={i} style={{
              padding: '2px 8px', borderRadius: 4, fontSize: 11,
              background: C.gold + '22', border: `1px solid ${C.gold}44`,
              color: C.gold, fontFamily: F.mono,
            }}>{n}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label style={lbl}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} style={input} />
    </div>
  );
}

function FieldArea({ label, value, onChange }) {
  return (
    <div>
      <label style={lbl}>{label}</label>
      <textarea value={value} onChange={e => onChange(e.target.value)} style={textarea(80)} />
    </div>
  );
}

// ============================== Estilos ==============================
const modalBg = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
  zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: 16,
};
const modalBox = {
  background: C.surface, borderRadius: 14, border: `1px solid ${C.gold}44`,
  width: 'min(900px, 100%)', maxHeight: '90vh', overflow: 'hidden',
  display: 'flex', flexDirection: 'column',
};
const btnAdd = {
  padding: '5px 11px', borderRadius: 7,
  border: `1px solid ${C.gold}55`, background: C.gold + '11',
  color: C.gold, cursor: 'pointer',
  fontFamily: F.body, fontSize: 12,
};
const btnSecondary = {
  padding: '8px 16px', borderRadius: 8,
  border: `1px solid ${C.border}`, background: 'transparent',
  color: C.text, cursor: 'pointer', fontFamily: F.body, fontSize: 13,
};
const btnDelete = {
  padding: '4px 10px', borderRadius: 6,
  border: `1px solid ${C.red}55`, background: C.red + '22',
  color: C.redBr, cursor: 'pointer', fontFamily: F.serif, fontSize: 14,
};
const btnDeleteSmall = {
  padding: '2px 7px', borderRadius: 5,
  border: `1px solid ${C.red}55`, background: C.red + '22',
  color: C.redBr, cursor: 'pointer', fontFamily: F.serif, fontSize: 12,
};
const btnIcon = {
  padding: '4px 8px', borderRadius: 6,
  border: `1px solid ${C.border}`, background: C.card,
  color: C.muted, cursor: 'pointer', fontFamily: F.body, fontSize: 11,
};
const lbl = {
  fontSize: 11, color: C.muted, fontFamily: F.mono, display: 'block', marginBottom: 4,
};
const input = {
  width: '100%', background: C.surface, border: `1px solid ${C.border}`,
  borderRadius: 7, padding: '8px 11px', color: C.text,
  fontFamily: F.body, fontSize: 13, outline: 'none', boxSizing: 'border-box',
};
const textarea = (minH = 80) => ({
  width: '100%', minHeight: minH,
  background: C.surface, border: `1px solid ${C.border}`,
  borderRadius: 7, padding: '8px 11px', color: C.text,
  fontFamily: F.body, fontSize: 13, outline: 'none',
  resize: 'vertical', boxSizing: 'border-box',
});
const emptyMsg = {
  color: C.muted, fontFamily: F.body, fontSize: 13,
  padding: 20, textAlign: 'center',
};
