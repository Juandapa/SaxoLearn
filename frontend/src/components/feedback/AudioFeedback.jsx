import { useState, useRef, useEffect } from 'react';
import { C, F } from '../../utils/theme';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function getToken() { return localStorage.getItem('saxo_token'); }

const STEPS = {
  IDLE: 'idle',
  PERMISSION: 'permission',
  COUNTDOWN: 'countdown',
  RECORDING: 'recording',
  ANALYZING: 'analyzing',
  RESULT: 'result',
};

/**
 * Módulo de grabación uniforme.
 * - Frase fija e idéntica en todas las lecciones.
 * - No le decimos al usuario qué tocar exactamente: él decide algo relacionado con la lección.
 * - La IA recibe el contexto/título de la lección y deja un comentario que opina sobre la
 *   afinación, la interpretación y conecta con lo aprendido en la lección.
 */
export default function AudioFeedback({ lesson, exercise = null }) {
  const [step, setStep] = useState(STEPS.IDLE);
  const [countdown, setCountdown] = useState(3);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [level, setLevel] = useState(0);

  const mediaRecorder = useRef(null);
  const stream = useRef(null);
  const chunks = useRef([]);
  const timer = useRef(null);
  const audioCtx = useRef(null);
  const analyser = useRef(null);
  const rafId = useRef(null);

  // Contexto que enviamos a la IA: título y, si existe, ai_context de la lección
  const lessonTitle = lesson?.title || 'Lección de saxofón';
  const lessonContext = [
    lessonTitle,
    lesson?.subtitle || '',
    lesson?.ai_context || '',
  ].filter(Boolean).join(' — ');

  const MAX_SECONDS = exercise?.maxSeconds || 30;

  useEffect(() => {
    return () => { cleanupRecording(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cleanupRecording = () => {
    if (timer.current) { clearInterval(timer.current); timer.current = null; }
    if (rafId.current) { cancelAnimationFrame(rafId.current); rafId.current = null; }
    if (stream.current) {
      stream.current.getTracks().forEach(t => t.stop());
      stream.current = null;
    }
    if (audioCtx.current && audioCtx.current.state !== 'closed') {
      try { audioCtx.current.close(); } catch (_) {}
      audioCtx.current = null;
    }
  };

  const startMeter = (mediaStream) => {
    try {
      audioCtx.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioCtx.current.createMediaStreamSource(mediaStream);
      analyser.current = audioCtx.current.createAnalyser();
      analyser.current.fftSize = 256;
      source.connect(analyser.current);
      const data = new Uint8Array(analyser.current.frequencyBinCount);
      const tick = () => {
        if (!analyser.current) return;
        analyser.current.getByteFrequencyData(data);
        const sum = data.reduce((a, b) => a + b, 0);
        const avg = sum / data.length / 255;
        setLevel(avg);
        rafId.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (_) {}
  };

  const requestMic = async () => {
    setError(''); setResult(null);
    setStep(STEPS.PERMISSION);
    try {
      const ms = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
      stream.current = ms;
      startMeter(ms);
      setCountdown(3);
      setStep(STEPS.COUNTDOWN);
      let c = 3;
      const cd = setInterval(() => {
        c -= 1;
        if (c <= 0) { clearInterval(cd); startRecording(); }
        else setCountdown(c);
      }, 1000);
    } catch (e) {
      setError('No se pudo acceder al micrófono. Revisa los permisos del navegador y vuelve a intentar.');
      setStep(STEPS.IDLE);
      cleanupRecording();
    }
  };

  const startRecording = () => {
    if (!stream.current) {
      setError('Se perdió el acceso al micrófono.');
      setStep(STEPS.IDLE);
      return;
    }
    try {
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : (MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '');
      mediaRecorder.current = mimeType
        ? new MediaRecorder(stream.current, { mimeType })
        : new MediaRecorder(stream.current);
      chunks.current = [];
      mediaRecorder.current.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.current.push(e.data); };
      mediaRecorder.current.onstop = async () => { await analyzeRecording(); };
      mediaRecorder.current.start(200);
      setSeconds(0);
      setStep(STEPS.RECORDING);
      timer.current = setInterval(() => {
        setSeconds(s => {
          if (s + 1 >= MAX_SECONDS) { stopRecording(); return MAX_SECONDS; }
          return s + 1;
        });
      }, 1000);
    } catch (e) {
      setError('No se pudo iniciar la grabación: ' + e.message);
      setStep(STEPS.IDLE);
      cleanupRecording();
    }
  };

  const stopRecording = () => {
    if (timer.current) { clearInterval(timer.current); timer.current = null; }
    if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
      try { mediaRecorder.current.stop(); } catch (_) {}
    }
    if (rafId.current) { cancelAnimationFrame(rafId.current); rafId.current = null; }
  };

  const analyzeRecording = async () => {
    setStep(STEPS.ANALYZING);
    try {
      if (chunks.current.length === 0) throw new Error('No se grabó audio. Verifica que el micrófono esté funcionando.');
      const blob = new Blob(chunks.current, { type: 'audio/webm' });
      const form = new FormData();
      form.append('file', blob, 'recording.webm');
      // Contexto de la lección + contexto personalizado del ejercicio
      let fullContext = lessonContext || '';
      if (exercise?.ai_feedback_context) {
        fullContext += (fullContext ? '. ' : '') + 'Instrucción específica del profesor: ' + exercise.ai_feedback_context;
      }
      form.append('exercise_context', fullContext);
      if (lesson?.id) form.append('lesson_id', String(lesson.id));
      // Si el ejercicio tiene notas esperadas (scale_detect), enviarlas al backend
      if (exercise?.scale && Array.isArray(exercise.scale) && exercise.scale.length > 0) {
        form.append('expected_notes', exercise.scale.join(','));
      }

      const token = getToken();
      if (!token) throw new Error('No hay sesión activa. Vuelve a iniciar sesión.');

      const resp = await fetch(`${API}/audio/analyze`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });

      if (resp.status === 401) throw new Error('Sesión expirada. Vuelve a iniciar sesión.');
      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.detail || `Error ${resp.status} del servidor`);
      }

      const data = await resp.json();
      setResult(data);
      setStep(STEPS.RESULT);
    } catch (e) {
      let msg = e.message || 'Error desconocido';
      if (msg.toLowerCase().includes('failed to fetch')) {
        msg = 'No se pudo conectar con el servidor. Verifica que el backend esté corriendo en ' + API;
      }
      setError(msg);
      setStep(STEPS.IDLE);
    } finally {
      cleanupRecording();
    }
  };

  const reset = () => {
    setResult(null);
    setError('');
    setSeconds(0);
    setLevel(0);
    setStep(STEPS.IDLE);
    cleanupRecording();
  };

  // Convierte cents promedio en una palabra (sin mostrar el número)
  const tuningLabel = (cents, absC) => {
    // Usar desviación absoluta promedio (más honesta) si está disponible
    const a = absC != null ? Math.abs(absC) : Math.abs(cents || 0);
    const dir = (cents || 0) > 0 ? 'alta' : 'baja';
    if (a < 5) return { txt: 'Afinación excelente', color: C.greenBr };
    if (a < 12) return { txt: `Buena, con leve tendencia ${dir}`, color: C.gold };
    if (a < 20) return { txt: `Un poco ${dir}`, color: C.gold };
    if (a < 35) return { txt: `Claramente ${dir}`, color: C.redBr };
    return { txt: 'Afinación irregular — practica notas largas', color: C.redBr };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* CABECERA: invitación general, sin pedir algo específico */}
      <div style={{
        background: `linear-gradient(135deg, ${C.gold}15, ${C.gold}05)`,
        border: `1px solid ${C.gold}33`,
        borderRadius: 12, padding: '16px 20px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span style={{ fontSize: 18 }}>🎷</span>
          <div style={{ fontFamily: F.serif, color: C.goldBr, fontSize: 15, letterSpacing: 1 }}>
            Graba tu interpretación
          </div>
        </div>
        <div style={{
          fontFamily: F.body, color: C.text, fontSize: 14, lineHeight: 1.7,
        }}>
          Toma lo que aprendiste en esta lección y toca algo con tu saxofón —
          puede ser un fragmento, una escala, una frase corta o un ejercicio que
          quieras practicar. El asistente escuchará y te dirá si suena afinado,
          dará un comentario sobre tu interpretación y lo relacionará con lo que
          se vio en la lección.
        </div>
      </div>

      {step === STEPS.IDLE && !result && (
        <div style={{
          background: C.card, border: `1px solid ${C.border}`,
          borderRadius: 12, padding: 20,
        }}>
          <div style={{ fontFamily: F.body, color: C.muted, fontSize: 13, lineHeight: 1.7, marginBottom: 16 }}>
            Cuando pulses el botón, tendrás 3 segundos de preparación. Toca con calma y sonido firme.
          </div>
          <button onClick={requestMic} style={{
            width: '100%', padding: '14px',
            borderRadius: 10, border: `2px solid ${C.redBr}`,
            background: `linear-gradient(135deg, ${C.red}44, ${C.red}22)`,
            color: C.redBr, cursor: 'pointer',
            fontFamily: F.serif, fontSize: 15, letterSpacing: 2,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: C.redBr }} />
            COMENZAR GRABACIÓN
          </button>
        </div>
      )}

      {step === STEPS.PERMISSION && (
        <div style={{
          background: C.card, border: `1px solid ${C.border}`,
          borderRadius: 12, padding: 30, textAlign: 'center',
        }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>🎤</div>
          <div style={{ fontFamily: F.serif, color: C.gold, fontSize: 15, marginBottom: 6 }}>
            Acepta el permiso del micrófono
          </div>
          <div style={{ fontFamily: F.body, color: C.muted, fontSize: 12 }}>
            Tu navegador te pedirá autorización. Esto es necesario para grabar.
          </div>
        </div>
      )}

      {step === STEPS.COUNTDOWN && (
        <div style={{
          background: C.card, border: `1px solid ${C.gold}55`,
          borderRadius: 12, padding: 30, textAlign: 'center',
        }}>
          <div style={{ fontFamily: F.body, color: C.muted, fontSize: 12, marginBottom: 10, letterSpacing: 2 }}>
            PREPÁRATE
          </div>
          <div style={{
            fontFamily: F.serif, fontSize: 72, color: C.goldBr,
            fontWeight: 700, lineHeight: 1, marginBottom: 8,
          }}>
            {countdown}
          </div>
          <div style={{ fontFamily: F.body, color: C.text, fontSize: 13 }}>
            Coloca tu saxofón en posición y respira profundo
          </div>
          <button onClick={reset} style={{
            marginTop: 16, padding: '6px 14px', borderRadius: 6,
            border: `1px solid ${C.border}`, background: 'transparent',
            color: C.muted, cursor: 'pointer', fontFamily: F.body, fontSize: 12,
          }}>Cancelar</button>
        </div>
      )}

      {step === STEPS.RECORDING && (
        <div style={{
          background: C.card, border: `2px solid ${C.redBr}`,
          borderRadius: 12, padding: 22, textAlign: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 14 }}>
            <span style={{
              width: 14, height: 14, borderRadius: '50%', background: C.redBr,
              display: 'inline-block', animation: 'pulse 1s infinite',
            }} />
            <span style={{ fontFamily: F.serif, color: C.redBr, fontSize: 14, letterSpacing: 2 }}>
              GRABANDO
            </span>
          </div>

          <div style={{
            height: 8, background: C.surface, borderRadius: 4,
            overflow: 'hidden', marginBottom: 10, position: 'relative',
          }}>
            <div style={{
              height: '100%',
              width: `${Math.min(100, level * 200)}%`,
              background: level < 0.05
                ? C.muted
                : `linear-gradient(90deg, ${C.greenBr}, ${C.gold}, ${C.redBr})`,
              transition: 'width 0.05s linear',
            }} />
          </div>
          <div style={{ fontSize: 11, color: level < 0.05 ? C.redBr : C.muted, fontFamily: F.body, marginBottom: 16 }}>
            {level < 0.05 ? '⚠ No se detecta sonido — toca más cerca del micrófono' : 'Sonido detectado ✓'}
          </div>

          <div style={{
            height: 4, background: C.surface, borderRadius: 2,
            overflow: 'hidden', marginBottom: 18,
          }}>
            <div style={{
              height: '100%', width: `${(seconds / MAX_SECONDS) * 100}%`,
              background: C.gold, transition: 'width 1s linear',
            }} />
          </div>

          <button onClick={stopRecording} style={{
            padding: '10px 28px', borderRadius: 8,
            border: `1px solid ${C.redBr}`,
            background: C.red + '44', color: C.redBr,
            cursor: 'pointer', fontFamily: F.serif, fontSize: 14, letterSpacing: 1,
          }}>
            ⏹ DETENER Y ANALIZAR
          </button>
        </div>
      )}

      {step === STEPS.ANALYZING && (
        <div style={{
          background: C.card, border: `1px solid ${C.gold}55`,
          borderRadius: 12, padding: 30, textAlign: 'center',
        }}>
          <div style={{
            display: 'inline-block', width: 32, height: 32, borderRadius: '50%',
            border: `3px solid ${C.surface}`, borderTopColor: C.gold,
            animation: 'spin 1s linear infinite', marginBottom: 12,
          }} />
          <div style={{ fontFamily: F.serif, color: C.gold, fontSize: 15, marginBottom: 4 }}>
            Escuchando tu grabación
          </div>
          <div style={{ fontFamily: F.body, color: C.muted, fontSize: 12 }}>
            El asistente está preparando tu retroalimentación...
          </div>
        </div>
      )}

      {error && step !== STEPS.RECORDING && (
        <div style={{
          background: C.red + '22', border: `1px solid ${C.red}`,
          borderRadius: 8, padding: '12px 16px',
          fontSize: 13, color: C.redBr, fontFamily: F.body,
          display: 'flex', gap: 10, alignItems: 'flex-start',
        }}>
          <span style={{ fontSize: 16 }}>⚠</span>
          <div style={{ flex: 1 }}>{error}</div>
        </div>
      )}

      {step === STEPS.RESULT && result && (
        <div style={{
          background: C.card, border: `1px solid ${C.border}`,
          borderRadius: 12, padding: 18,
          display: 'flex', flexDirection: 'column', gap: 14,
        }}>
          {result.analysis?.error && (
            <div style={{
              background: C.red + '22', border: `1px solid ${C.red}`,
              borderRadius: 8, padding: '10px 14px',
              fontSize: 13, color: C.redBr, fontFamily: F.body,
            }}>
              {result.analysis.error}
            </div>
          )}

          {!result.analysis?.error && (
            <>
              {result.analysis?.total_notes_detected > 0 && (() => {
                const t = tuningLabel(result.analysis.avg_tuning_cents, result.analysis.avg_abs_tuning_cents);
                return (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    background: C.surface, border: `1px solid ${t.color}44`,
                    borderRadius: 10, padding: '10px 14px',
                  }}>
                    <span style={{ fontSize: 18 }}>🎯</span>
                    <div style={{ fontFamily: F.serif, fontSize: 13, color: C.muted, letterSpacing: 1 }}>
                      AFINACIÓN:
                    </div>
                    <div style={{ fontFamily: F.serif, fontSize: 14, color: t.color, fontWeight: 600 }}>
                      {t.txt}
                    </div>
                  </div>
                );
              })()}

              {/* Notas detectadas vs esperadas */}
              {result.analysis?.notes_detected && result.analysis.notes_detected.length > 0 && (
                <div style={{
                  background: C.surface, border: `1px solid ${C.border}`,
                  borderRadius: 10, padding: '10px 14px',
                }}>
                  <div style={{ fontSize: 10, color: C.muted, fontFamily: F.mono, marginBottom: 8, letterSpacing: 1 }}>
                    🎵 NOTAS DETECTADAS
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: exercise?.scale?.length > 0 ? 10 : 0 }}>
                    {result.analysis.notes_detected.map((n, i) => (
                      <span key={i} style={{
                        padding: '4px 10px', borderRadius: 6,
                        background: C.gold + '22', border: `1px solid ${C.gold}44`,
                        fontFamily: F.serif, fontSize: 13, color: C.goldBr,
                      }}>{n}</span>
                    ))}
                  </div>
                  {exercise?.scale && exercise.scale.length > 0 && result.analysis.comparison && (
                    <>
                      <div style={{ fontSize: 10, color: C.muted, fontFamily: F.mono, marginBottom: 8, letterSpacing: 1 }}>
                        🎯 NOTAS ESPERADAS (escritas)
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {(result.analysis.comparison.details || []).map((d, i) => (
                          <span key={i} style={{
                            padding: '4px 10px', borderRadius: 6,
                            background: d.correct ? C.green + '22' : C.red + '22',
                            border: `1px solid ${d.correct ? C.green + '44' : C.red + '44'}`,
                            fontFamily: F.serif, fontSize: 13,
                            color: d.correct ? C.greenBr : C.redBr,
                          }}>{d.correct ? '✓' : '✗'} {d.expected_written || exercise.scale[i]}</span>
                        ))}
                      </div>
                      <div style={{ fontSize: 10, color: C.muted, fontFamily: F.mono, marginTop: 6 }}>
                        {result.analysis.comparison.correct}/{result.analysis.comparison.total} correctas
                      </div>
                    </>
                  )}
                  {exercise?.scale && exercise.scale.length > 0 && !result.analysis.comparison && (
                    <>
                      <div style={{ fontSize: 10, color: C.muted, fontFamily: F.mono, marginBottom: 8, letterSpacing: 1 }}>
                        🎯 NOTAS ESPERADAS
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {exercise.scale.map((n, i) => (
                          <span key={i} style={{
                            padding: '4px 10px', borderRadius: 6,
                            background: C.gold + '22', border: `1px solid ${C.gold}44`,
                            fontFamily: F.serif, fontSize: 13, color: C.goldBr,
                          }}>{n}</span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {result.feedback && (
                <div style={{
                  background: `linear-gradient(135deg, ${C.gold}15, ${C.gold}05)`,
                  border: `1px solid ${C.gold}33`,
                  borderRadius: 10, padding: '16px 18px',
                }}>
                  <div style={{
                    fontSize: 10, color: C.gold, fontFamily: F.mono,
                    marginBottom: 10, letterSpacing: 2,
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    <span>🎓</span> COMENTARIO DE SAXI
                  </div>
                  <div style={{
                    fontFamily: F.body, color: C.text, fontSize: 14,
                    lineHeight: 1.75, whiteSpace: 'pre-line',
                  }}>
                    {result.feedback}
                  </div>
                </div>
              )}
            </>
          )}

          <button onClick={reset} style={{
            padding: '10px 18px', borderRadius: 8,
            border: `1px solid ${C.gold}55`, background: C.gold + '11',
            color: C.goldBr, cursor: 'pointer',
            fontFamily: F.serif, fontSize: 13, letterSpacing: 1,
          }}>
            ↺ INTENTAR DE NUEVO
          </button>
        </div>
      )}

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
