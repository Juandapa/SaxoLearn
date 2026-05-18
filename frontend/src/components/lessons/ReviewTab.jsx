import { useState } from 'react';
import { C, F } from '../../utils/theme';
import { assistantService } from '../../services/api';

function buildCards(rawQuestions) {
  return rawQuestions.map((q, i) => {
    if (typeof q === 'object' && q.type) {
      return { id: i, ...q };
    }
    // Backwards compat: strings viejos alternan open/flashcard
    const text = typeof q === 'string' ? q : q.question || q;
    const type = i % 2 === 0 ? 'open' : 'flashcard';
    return { id: i, question: text, type };
  });
}

function OpenCard({ card, lessonTitle, onNext }) {
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!answer.trim()) return;
    setLoading(true);
    setSubmitted(true);
    setError('');
    try {
      const prompt = `Estás evaluando una pregunta de repaso de saxofón.
Pregunta: "${card.question}"
Respuesta del estudiante: "${answer}"

Evalúa en máximo 3 oraciones con tono cercano y motivador: di si la respuesta es correcta, parcialmente correcta o incorrecta, y si hace falta corrige o completa la información clave. Usa 1-2 emojis pertinentes (✓ ✗ 🎯 💡 👏).`;
      const data = await assistantService.chat(prompt, null, lessonTitle ? `Lección: ${lessonTitle}` : '');
      setFeedback(data.reply || 'No se obtuvo respuesta del asistente.');
    } catch (e) {
      setError(e.message || 'No se pudo evaluar.');
      setSubmitted(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{
        fontFamily: F.body, color: C.text, fontSize: 14, lineHeight: 1.7,
        padding: '14px 16px', background: C.surface,
        borderRadius: 10, border: `1px solid ${C.border}`,
      }}>
        {card.question}
      </div>
      <textarea
        value={answer}
        onChange={e => setAnswer(e.target.value)}
        disabled={submitted && !error}
        placeholder="Escribe tu respuesta aquí..."
        style={{
          width: '100%', minHeight: 90, background: C.surface,
          border: `1px solid ${C.border}`, borderRadius: 9,
          padding: '10px 14px', color: C.text, fontSize: 13,
          fontFamily: F.body, outline: 'none', resize: 'vertical',
          boxSizing: 'border-box',
          opacity: (submitted && !error) ? 0.6 : 1,
        }}
      />
      {!submitted && (
        <button
          onClick={submit}
          disabled={!answer.trim()}
          style={{
            padding: '9px 20px', borderRadius: 8,
            border: `1px solid ${C.gold}`, background: C.gold + '22',
            color: C.gold,
            cursor: answer.trim() ? 'pointer' : 'default',
            fontFamily: F.serif, fontSize: 13, alignSelf: 'flex-end',
            opacity: answer.trim() ? 1 : 0.5,
          }}
        >
          Evaluar con IA
        </button>
      )}
      {loading && (
        <div style={{
          color: C.muted, fontFamily: F.body, fontSize: 12,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span style={{
            width: 12, height: 12, borderRadius: '50%',
            border: `2px solid ${C.surface}`, borderTopColor: C.gold,
            animation: 'spin 1s linear infinite',
          }} />
          Evaluando tu respuesta...
        </div>
      )}
      {error && (
        <div style={{
          background: C.red + '22', border: `1px solid ${C.red}`,
          borderRadius: 8, padding: '10px 14px',
          fontSize: 13, color: C.redBr, fontFamily: F.body,
        }}>
          {error}
        </div>
      )}
      {feedback && !error && (
        <div style={{
          background: `linear-gradient(135deg, ${C.gold}15, ${C.gold}05)`,
          border: `1px solid ${C.gold}33`,
          borderRadius: 10, padding: '12px 16px',
          fontFamily: F.body, color: C.text, fontSize: 13, lineHeight: 1.7,
        }}>
          <div style={{ fontSize: 10, color: C.gold, fontFamily: F.mono, marginBottom: 6, letterSpacing: 1 }}>
            🎓 EVALUACIÓN DE SAXI
          </div>
          {feedback}
        </div>
      )}
      {submitted && feedback && !error && (
        <button onClick={onNext} style={{
          padding: '9px 20px', borderRadius: 8,
          border: `1px solid ${C.gold}`, background: C.gold + '22',
          color: C.gold, cursor: 'pointer',
          fontFamily: F.serif, fontSize: 13, alignSelf: 'flex-end',
        }}>
          Siguiente →
        </button>
      )}
    </div>
  );
}

function FlashCard({ card, lessonTitle, onNext }) {
  const [revealed, setRevealed] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const reveal = async () => {
    setRevealed(true);
    setLoading(true);
    setError('');
    try {
      const prompt = `Pregunta de repaso de saxofón: "${card.question}"

Da la respuesta correcta de forma clara y didáctica, en máximo 3 oraciones. Tono cercano y motivador, con 1-2 emojis pertinentes (🎷 🎵 💡 ✨). NO menciones libros ni fuentes.`;
      const data = await assistantService.chat(prompt, null, lessonTitle ? `Lección: ${lessonTitle}` : '');
      setExplanation(data.reply || 'No se obtuvo respuesta del asistente.');
    } catch (e) {
      setError(e.message || 'No se pudo cargar la respuesta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{
        padding: '24px 20px', background: C.surface, borderRadius: 12,
        border: `1px solid ${revealed ? C.gold + '55' : C.border}`, textAlign: 'center',
        minHeight: 100, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'border-color 0.3s',
      }}>
        <div style={{ fontFamily: F.serif, color: C.text, fontSize: 15, lineHeight: 1.7 }}>
          {card.question}
        </div>
      </div>

      {!revealed && (
        <button onClick={reveal} style={{
          padding: '10px', borderRadius: 9,
          border: `1px solid ${C.gold}44`, background: C.gold + '11',
          color: C.gold, cursor: 'pointer',
          fontFamily: F.serif, fontSize: 13,
        }}>
          👁 Revelar respuesta
        </button>
      )}

      {revealed && loading && (
        <div style={{
          padding: '14px 16px', background: C.surface, borderRadius: 10,
          color: C.muted, fontFamily: F.body, fontSize: 12,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span style={{
            width: 12, height: 12, borderRadius: '50%',
            border: `2px solid ${C.border}`, borderTopColor: C.gold,
            animation: 'spin 1s linear infinite',
          }} />
          Consultando con Saxi...
        </div>
      )}

      {revealed && error && (
        <div style={{
          background: C.red + '22', border: `1px solid ${C.red}`,
          borderRadius: 8, padding: '10px 14px',
          fontSize: 13, color: C.redBr, fontFamily: F.body,
        }}>
          {error}
        </div>
      )}

      {revealed && explanation && (
        <>
          <div style={{
            padding: '14px 18px',
            background: `linear-gradient(135deg, ${C.gold}15, ${C.gold}05)`,
            border: `1px solid ${C.gold}33`, borderRadius: 12,
            fontFamily: F.body, color: C.text, fontSize: 13, lineHeight: 1.7,
          }}>
            <div style={{ fontSize: 10, color: C.gold, fontFamily: F.mono, marginBottom: 6, letterSpacing: 1 }}>
              💡 RESPUESTA
            </div>
            {explanation}
          </div>
          <button onClick={onNext} style={{
            padding: '9px 20px', borderRadius: 8,
            border: `1px solid ${C.green}`, background: C.green + '22',
            color: C.greenBr, cursor: 'pointer',
            fontFamily: F.serif, fontSize: 13, alignSelf: 'flex-end',
          }}>
            Entendido →
          </button>
        </>
      )}
    </div>
  );
}

function ReviewQuizAbc({ card, onNext }) {
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const options = Array.isArray(card.options) ? card.options : [];
  const correctIndex = typeof card.correct === 'number' ? card.correct : 0;

  const submit = () => {
    if (selected === null) return;
    setShowResult(true);
  };

  const isCorrect = showResult && selected === correctIndex;
  const isWrong = showResult && selected !== correctIndex;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{
        fontFamily: F.body, color: C.text, fontSize: 14, lineHeight: 1.7,
        padding: '14px 16px', background: C.surface,
        borderRadius: 10, border: `1px solid ${C.border}`,
      }}>
        {card.question}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {options.map((opt, i) => {
          const letter = String.fromCharCode(65 + i);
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
              disabled={showResult}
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
                fontSize: 12, fontFamily: F.serif, fontWeight: 700, flexShrink: 0,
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
            padding: '9px 20px', borderRadius: 8,
            border: `1px solid ${C.gold}`, background: C.gold + '22',
            color: C.gold, fontFamily: F.serif, fontSize: 13,
            cursor: selected === null ? 'default' : 'pointer',
            opacity: selected === null ? 0.5 : 1, alignSelf: 'flex-end',
          }}
        >
          Comprobar
        </button>
      )}

      {isWrong && (
        <div style={{
          padding: '10px 14px', borderRadius: 8,
          background: C.red + '11', border: `1px solid ${C.red}44`,
          color: C.text, fontFamily: F.body, fontSize: 13, lineHeight: 1.6,
        }}>
          {card.explanation
            ? <><span style={{ color: C.gold }}>💡 </span>{card.explanation}</>
            : 'Respuesta incorrecta. Revisa la teoría de esta lección.'}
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
        <>
          <div style={{
            padding: '10px 14px', borderRadius: 8,
            background: C.green + '11', border: `1px solid ${C.green}44`,
            color: C.greenBr, fontFamily: F.body, fontSize: 13,
          }}>
            ✓ ¡Correcto!{card.explanation ? ' ' + card.explanation : ''}
          </div>
          <button onClick={onNext} style={{
            padding: '9px 20px', borderRadius: 8,
            border: `1px solid ${C.green}`, background: C.green + '22',
            color: C.greenBr, cursor: 'pointer',
            fontFamily: F.serif, fontSize: 13, alignSelf: 'flex-end',
          }}>
            Siguiente →
          </button>
        </>
      )}
    </div>
  );
}

export default function ReviewTab({ questions, lessonTitle }) {
  const [cards] = useState(() => buildCards(questions || []));
  const [current, setCurrent] = useState(0);
  const [done, setDone] = useState(false);

  if (!questions || questions.length === 0) {
    return (
      <div style={{
        textAlign: 'center', color: C.muted,
        fontFamily: F.body, padding: 40,
      }}>
        No hay preguntas de repaso para esta lección.
      </div>
    );
  }

  if (done) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
        <div style={{ fontFamily: F.serif, color: C.text, fontSize: 18, marginBottom: 8 }}>
          ¡Repaso completado!
        </div>
        <div style={{ fontFamily: F.body, color: C.muted, fontSize: 14, marginBottom: 20 }}>
          Has revisado todas las preguntas de esta lección.
        </div>
        <button onClick={() => { setCurrent(0); setDone(false); }} style={{
          padding: '10px 24px', borderRadius: 9,
          border: `1px solid ${C.gold}`, background: C.gold + '22',
          color: C.gold, cursor: 'pointer',
          fontFamily: F.serif, fontSize: 14,
        }}>
          ↺ Repetir repaso
        </button>
      </div>
    );
  }

  const card = cards[current];
  const onNext = () => {
    if (current + 1 >= cards.length) setDone(true);
    else setCurrent(c => c + 1);
  };

  return (
    <div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        marginBottom: 16, alignItems: 'center',
      }}>
        <span style={{ fontFamily: F.mono, color: C.muted, fontSize: 12 }}>
          Pregunta {current + 1} de {cards.length}
        </span>
        <div style={{ display: 'flex', gap: 4 }}>
          {cards.map((_, i) => (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: '50%',
              background: i < current ? C.green : i === current ? C.gold : C.border,
              transition: 'background 0.3s',
            }} />
          ))}
        </div>
        <span style={{
          fontSize: 11, color: C.muted, fontFamily: F.body,
          padding: '3px 9px', borderRadius: 8,
          background: C.surface, border: `1px solid ${C.border}`,
        }}>
          {card.type === 'open' ? '✏️ Respuesta abierta' : card.type === 'quiz_abc' ? '📝 Quiz ABC' : '🃏 Flashcard'}
        </span>
      </div>

      {card.type === 'open' && (
        <OpenCard card={card} lessonTitle={lessonTitle} onNext={onNext} />
      )}
      {card.type === 'flashcard' && (
        <FlashCard card={card} lessonTitle={lessonTitle} onNext={onNext} />
      )}
      {card.type === 'quiz_abc' && (
        <ReviewQuizAbc card={card} onNext={onNext} />
      )}
    </div>
  );
}
