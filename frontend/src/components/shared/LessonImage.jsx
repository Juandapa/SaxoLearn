import { useState, useEffect } from 'react';
import { C, F } from '../../utils/theme';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
function getToken() { return localStorage.getItem('saxo_token'); }

// ── SVG Components para diagramas técnicos ────────────────────────────────────

const SAX_DIAGRAM_SVG = () => (
  <svg viewBox="0 0 400 300" style={{ width: '100%', maxWidth: 400 }}>
    <rect width="400" height="300" fill={C.surface} rx="8" />
    <ellipse cx="80" cy="250" rx="45" ry="25" fill="none" stroke={C.gold} strokeWidth="2" />
    <text x="80" y="285" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily="Georgia">Campana</text>
    <path d="M 80 225 Q 100 150 130 100 L 150 100 Q 120 150 100 225 Z" fill={C.gold + '33'} stroke={C.gold} strokeWidth="1.5" />
    <text x="95" y="165" fill={C.text} fontSize="10" fontFamily="Georgia">Cuerpo</text>
    {[120, 145, 165, 185].map((y, i) => (
      <g key={i}>
        <circle cx="155" cy={y} r="7" fill={C.gold + '44'} stroke={C.gold} strokeWidth="1" />
        <line x1="155" y1={y} x2="175" y2={y} stroke={C.border} strokeWidth="1" />
      </g>
    ))}
    <text x="185" y="155" fill={C.muted} fontSize="9" fontFamily="Georgia">Llaves</text>
    <path d="M 150 100 Q 200 80 240 60" fill="none" stroke={C.gold} strokeWidth="3" />
    <text x="195" y="75" fill={C.text} fontSize="10" fontFamily="Georgia">Cuello</text>
    <rect x="235" y="45" width="30" height="18" rx="3" fill={C.gold + '55'} stroke={C.gold} strokeWidth="1.5" />
    <text x="275" y="57" fill={C.text} fontSize="10" fontFamily="Georgia">Boquilla</text>
    <circle cx="140" cy="108" r="5" fill={C.goldBr} stroke={C.gold} strokeWidth="1" />
    <text x="155" y="112" fill={C.goldBr} fontSize="9" fontFamily="Georgia">Llave 8va</text>
    <path d="M 120 130 Q 160 200 130 230" fill="none" stroke={C.muted} strokeWidth="1.5" strokeDasharray="4,2" />
    <text x="165" y="200" fill={C.muted} fontSize="9" fontFamily="Georgia">Cordón</text>
    <rect x="238" y="58" width="25" height="8" rx="2" fill="none" stroke={C.gold} strokeWidth="1.5" />
    <text x="268" y="67" fill={C.muted} fontSize="8" fontFamily="Georgia">Ligadura</text>
  </svg>
);

const STAFF_NOTES_SVG = ({ showMemory = false }) => {
  const lineY = [40, 56, 72, 88, 104];
  const notes = [
    { name: 'Mi', y: 104 }, { name: 'Fa', y: 96 },
    { name: 'Sol', y: 88 }, { name: 'La', y: 80 },
    { name: 'Si', y: 72 }, { name: 'Do', y: 64 },
    { name: 'Re', y: 56 }, { name: 'Mi', y: 48 },
  ];
  return (
    <svg viewBox="0 0 380 160" style={{ width: '100%' }}>
      <rect width="380" height="160" fill={C.surface} rx="8" />
      {lineY.map((y, i) => <line key={i} x1="30" y1={y} x2="350" y2={y} stroke={C.text} strokeWidth="0.8" opacity="0.6" />)}
      <text x="32" y="100" fontSize="72" fill={C.gold} fontFamily="serif" opacity="0.9">𝄞</text>
      {notes.map((n, i) => (
        <g key={i}>
          <ellipse cx={90 + i * 32} cy={n.y} rx="9" ry="6" fill={C.gold} transform={`rotate(-12,${90 + i * 32},${n.y})`} />
          <text x={90 + i * 32} y={n.y + 20} textAnchor="middle" fill={C.muted} fontSize="9" fontFamily="Georgia">{n.name}</text>
        </g>
      ))}
      {showMemory && (
        <>
          <text x="30" y="145" fill={C.gold} fontSize="9" fontFamily="Georgia">Líneas: Mi-Gato-Se-Durmió-Feliz</text>
          <text x="200" y="145" fill={C.goldBr} fontSize="9" fontFamily="Georgia">Espacios: FA-LA-DO-MI</text>
        </>
      )}
    </svg>
  );
};

const BREATHING_SVG = () => (
  <svg viewBox="0 0 380 200" style={{ width: '100%' }}>
    <rect width="380" height="200" fill={C.surface} rx="8" />
    <ellipse cx="190" cy="50" rx="25" ry="28" fill="none" stroke={C.text} strokeWidth="1.5" />
    <text x="190" y="55" textAnchor="middle" fill={C.muted} fontSize="9">Cabeza</text>
    <rect x="155" y="78" width="70" height="80" rx="10" fill="none" stroke={C.text} strokeWidth="1.5" />
    <ellipse cx="175" cy="110" rx="15" ry="22" fill={C.blue + '44'} stroke={C.blue} strokeWidth="1" />
    <ellipse cx="205" cy="110" rx="15" ry="22" fill={C.blue + '44'} stroke={C.blue} strokeWidth="1" />
    <text x="190" y="108" textAnchor="middle" fill={C.text} fontSize="8">Pulmones</text>
    <path d="M 155 148 Q 190 165 225 148" fill="none" stroke={C.gold} strokeWidth="2.5" />
    <text x="190" y="162" textAnchor="middle" fill={C.gold} fontSize="9">Diafragma</text>
    <path d="M 155 148 Q 140 155 145 168 Q 190 180 235 168 Q 240 155 225 148" fill={C.gold + '22'} stroke={C.goldBr} strokeWidth="1.5" strokeDasharray="4,2" />
    <text x="190" y="180" textAnchor="middle" fill={C.goldBr} fontSize="9">Abdomen se expande →</text>
    <text x="30" y="110" fill={C.green} fontSize="11" fontFamily="Georgia">INHALA →</text>
    <text x="300" y="110" fill={C.redBr} fontSize="11" fontFamily="Georgia">EXHALA</text>
  </svg>
);

const EMBOUCHURE_SVG = () => (
  <svg viewBox="0 0 380 200" style={{ width: '100%' }}>
    <rect width="380" height="200" fill={C.surface} rx="8" />
    <ellipse cx="190" cy="85" rx="55" ry="65" fill="none" stroke={C.text} strokeWidth="1.5" />
    <ellipse cx="170" cy="65" rx="8" ry="6" fill="none" stroke={C.text} strokeWidth="1" />
    <ellipse cx="210" cy="65" rx="8" ry="6" fill="none" stroke={C.text} strokeWidth="1" />
    <rect x="160" y="110" width="60" height="18" rx="9" fill={C.gold + '33'} stroke={C.gold} strokeWidth="2" />
    <rect x="165" y="115" width="50" height="8" rx="3" fill={C.gold + '55'} stroke={C.goldBr} strokeWidth="1.5" />
    <line x1="175" y1="112" x2="175" y2="116" stroke={C.text} strokeWidth="1" />
    <line x1="185" y1="112" x2="185" y2="116" stroke={C.text} strokeWidth="1" />
    <line x1="195" y1="112" x2="195" y2="116" stroke={C.text} strokeWidth="1" />
    <line x1="205" y1="112" x2="205" y2="116" stroke={C.text} strokeWidth="1" />
    <text x="290" y="115" fill={C.gold} fontSize="9" fontFamily="Georgia">Dientes</text>
    <text x="290" y="125" fill={C.gold} fontSize="9" fontFamily="Georgia">superiores</text>
    <line x1="215" y1="113" x2="285" y2="112" stroke={C.border} strokeWidth="0.8" strokeDasharray="3,2" />
    <text x="30" y="140" fill={C.muted} fontSize="9" fontFamily="Georgia">Labio inferior</text>
    <text x="30" y="150" fill={C.muted} fontSize="9" fontFamily="Georgia">doblado hacia adentro</text>
    <line x1="155" y1="125" x2="105" y2="138" stroke={C.border} strokeWidth="0.8" strokeDasharray="3,2" />
    <text x="190" y="185" textAnchor="middle" fill={C.goldBr} fontSize="10" fontFamily="Georgia">Mejillas PLANAS — nunca infladas</text>
  </svg>
);

const NOTE_VALUES_SVG = () => {
  const notes = [
    { name: 'Redonda', beats: '4 tiempos', x: 50 },
    { name: 'Blanca', beats: '2 tiempos', x: 140 },
    { name: 'Negra', beats: '1 tiempo', x: 228 },
    { name: 'Corchea', beats: '½ tiempo', x: 314 },
  ];
  return (
    <svg viewBox="0 0 380 140" style={{ width: '100%' }}>
      <rect width="380" height="140" fill={C.surface} rx="8" />
      {notes.map((n, i) => (
        <g key={i}>
          {i === 0 && <ellipse cx={n.x} cy="55" rx="14" ry="10" fill="none" stroke={C.text} strokeWidth="2" transform={`rotate(-12,${n.x},55)`} />}
          {i === 1 && <>
            <ellipse cx={n.x} cy="55" rx="12" ry="8" fill="none" stroke={C.text} strokeWidth="2" transform={`rotate(-12,${n.x},55)`} />
            <line x1={n.x + 11} y1="53" x2={n.x + 11} y2="25" stroke={C.text} strokeWidth="1.5" />
          </>}
          {i === 2 && <>
            <ellipse cx={n.x} cy="55" rx="12" ry="8" fill={C.text} stroke={C.text} strokeWidth="2" transform={`rotate(-12,${n.x},55)`} />
            <line x1={n.x + 11} y1="53" x2={n.x + 11} y2="25" stroke={C.text} strokeWidth="1.5" />
          </>}
          {i === 3 && <>
            <ellipse cx={n.x} cy="55" rx="12" ry="8" fill={C.text} stroke={C.text} strokeWidth="2" transform={`rotate(-12,${n.x},55)`} />
            <line x1={n.x + 11} y1="53" x2={n.x + 11} y2="25" stroke={C.text} strokeWidth="1.5" />
            <path d={`M ${n.x + 11} 25 Q ${n.x + 22} 30 ${n.x + 11} 38`} fill="none" stroke={C.text} strokeWidth="1.5" />
          </>}
          <text x={n.x} y="80" textAnchor="middle" fill={C.gold} fontSize="10" fontFamily="Georgia">{n.name}</text>
          <text x={n.x} y="95" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily="Georgia">{n.beats}</text>
        </g>
      ))}
      <text x="190" y="125" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily="Georgia">1 Redonda = 2 Blancas = 4 Negras = 8 Corcheas</text>
    </svg>
  );
};

const TUNER_SVG = () => (
  <svg viewBox="0 0 380 180" style={{ width: '100%' }}>
    <rect width="380" height="180" fill={C.surface} rx="8" />
    <rect x="60" y="20" width="260" height="140" rx="12" fill={C.card} stroke={C.border} strokeWidth="1.5" />
    <text x="190" y="75" textAnchor="middle" fill={C.gold} fontSize="42" fontFamily="Georgia" fontWeight="bold">La</text>
    <text x="190" y="95" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily="Georgia">440 Hz</text>
    <rect x="80" y="108" width="220" height="10" rx="5" fill={C.border} />
    <rect x="185" y="106" width="4" height="14" rx="2" fill={C.gold} />
    <rect x="183" y="108" width="8" height="10" rx="4" fill={C.green} />
    <text x="80" y="132" fill={C.muted} fontSize="9" fontFamily="Georgia">-50¢ (baja)</text>
    <text x="190" y="132" textAnchor="middle" fill={C.green} fontSize="9" fontFamily="Georgia">0¢ ✓</text>
    <text x="300" y="132" textAnchor="end" fill={C.muted} fontSize="9" fontFamily="Georgia">(alta) +50¢</text>
    <text x="190" y="152" textAnchor="middle" fill={C.greenBr} fontSize="10" fontFamily="Georgia">✓ Afinado</text>
  </svg>
);

const IMAGE_SEARCH_QUERIES = {
  sax_diagram: 'saxophone alto parts diagram labeled',
  reed_diagram: 'saxophone reed anatomy diagram',
  mouthpiece_reed_assembly: 'saxophone mouthpiece reed assembly correct position',
  saxophone_family: 'saxophone family soprano alto tenor baritone comparison',
  transposition_chart: 'saxophone alto transposition chart Eb',
  reed_placement_correct: 'saxophone reed placement correct alignment mouthpiece',
  ligature_position: 'saxophone ligature correct position screws side',
  neck_alignment: 'saxophone neck body connection octave key alignment',
  swab_maintenance: 'saxophone swab cleaning maintenance',
  posture_seated: 'saxophone player correct seated posture',
  fingering_chart_full: 'alto saxophone full fingering chart all notes',
  fingering_sol_la_si: 'saxophone fingering G A B comparison',
  fingering_mi_fa: 'saxophone fingering E F comparison',
  long_tones_exercise: 'saxophone long tones practice exercise',
  staff_sol_la_si: 'music staff treble clef G A B notes',
  scale_c_major_staff: 'C major scale treble clef staff notation',
  scale_structure_diagram: 'major scale whole half steps structure diagram',
  register_overview: 'saxophone register low middle high range',
  register_low_fingerings: 'saxophone low register fingerings',
  octave_key_usage: 'saxophone octave key thumb position',
  altissimo_register: 'saxophone altissimo high register fingerings',
  harmonic_series: 'harmonic overtone series saxophone diagram',
  pentatonic_major_staff: 'pentatonic major scale staff notation',
  pentatonic_minor_staff: 'pentatonic minor scale staff notation blues',
  blues_scale_staff: 'blues scale staff notation blue note',
  swing_feel_diagram: 'swing feel rhythm straight vs swing eighths diagram',
  blues_12_bar_chart: 'blues 12 bar progression chart G',
  metronome_usage: 'musician using metronome practice',
  reed_inspection: 'saxophone reed quality inspection light',
};

const SVG_COMPONENTS = {
  sax_diagram: SAX_DIAGRAM_SVG,
  staff_notes_labeled: () => <STAFF_NOTES_SVG />,
  memory_trick_staff: () => <STAFF_NOTES_SVG showMemory />,
  breathing_diagram: BREATHING_SVG,
  embouchure_diagram: EMBOUCHURE_SVG,
  note_values_tree: NOTE_VALUES_SVG,
  rhythm_note_values: NOTE_VALUES_SVG,
  tuner_cents_display: TUNER_SVG,
  cents_explanation: TUNER_SVG,
  staff_treble_clef: () => <STAFF_NOTES_SVG />,
};

function ImageFromUnsplash({ query, caption }) {
  const [imgUrl, setImgUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const encodedQuery = encodeURIComponent(query);
    const url = `https://source.unsplash.com/featured/600x350/?${encodedQuery}`;
    setImgUrl(url);
    setLoading(false);
  }, [query]);

  if (loading) {
    return (
      <div style={{ height: 160, background: C.surface, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: C.muted, fontSize: 12, fontFamily: F.body }}>Cargando imagen...</div>
      </div>
    );
  }
  return (
    <div style={{ borderRadius: 8, overflow: 'hidden', background: C.surface }}>
      <img
        src={imgUrl}
        alt={caption || query}
        style={{ width: '100%', height: 220, objectFit: 'cover', display: 'block' }}
        onError={() => setError(true)}
      />
      {error && (
        <div style={{ padding: '20px', textAlign: 'center', color: C.muted, fontSize: 12, fontFamily: F.body }}>
          Imagen de referencia: {caption || query}
        </div>
      )}
    </div>
  );
}

// Imágenes subidas por administrador. El backend exige auth, por eso usamos blob URL.
function UploadedImage({ id, caption }) {
  const [url, setUrl] = useState(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let revoke;
    let active = true;
    (async () => {
      try {
        const resp = await fetch(`${API}/lessons/image/${id}`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!resp.ok) throw new Error('No se pudo cargar');
        const blob = await resp.blob();
        const objUrl = URL.createObjectURL(blob);
        revoke = objUrl;
        if (active) setUrl(objUrl);
      } catch {
        if (active) setErr(true);
      }
    })();
    return () => {
      active = false;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [id]);

  if (err) {
    return (
      <div style={{ padding: 20, color: C.muted, fontSize: 12, fontFamily: F.body, textAlign: 'center' }}>
        No se pudo cargar la imagen.
      </div>
    );
  }
  if (!url) {
    return (
      <div style={{ height: 120, background: C.surface, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: C.muted, fontSize: 12, fontFamily: F.body }}>Cargando imagen...</div>
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={caption || ''}
      style={{ width: '100%', maxWidth: 480, height: 'auto', display: 'block', borderRadius: 8, margin: '0 auto' }}
    />
  );
}

// Detección de IDs de imágenes subidas: UUID hex + extensión común
function isUploadedImageId(id) {
  if (typeof id !== 'string') return false;
  return /^[a-f0-9]{16,}\.(jpg|jpeg|png|gif|webp)$/i.test(id);
}

// ── Main LessonImage component ────────────────────────────────────────────────

export default function LessonImage({ id, caption }) {
  if (!id) return null;

  // 1) ¿Es imagen subida desde el panel admin?
  if (isUploadedImageId(id)) {
    return (
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, overflow: 'hidden', marginBottom: 14, maxWidth: 500, marginLeft: 'auto', marginRight: 'auto' }}>
        <div style={{ padding: 8 }}>
          <UploadedImage id={id} caption={caption} />
        </div>
        {caption && (
          <div style={{ padding: '6px 14px 10px', fontSize: 11, color: C.muted, fontFamily: F.body, fontStyle: 'italic', borderTop: `1px solid ${C.border}` }}>
            {caption}
          </div>
        )}
      </div>
    );
  }

  // 2) ¿Es uno de los SVG predefinidos?
  const SvgComponent = SVG_COMPONENTS[id];
  if (SvgComponent) {
    return (
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, overflow: 'hidden', marginBottom: 14 }}>
        <div style={{ padding: 12 }}>
          <SvgComponent />
        </div>
        {caption && (
          <div style={{ padding: '6px 14px 10px', fontSize: 11, color: C.muted, fontFamily: F.body, fontStyle: 'italic', borderTop: `1px solid ${C.border}` }}>
            {caption}
          </div>
        )}
      </div>
    );
  }

  // 3) Fallback a búsqueda en Unsplash
  const query = IMAGE_SEARCH_QUERIES[id] || id.replace(/_/g, ' ') + ' music saxophone';

  return (
    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, overflow: 'hidden', marginBottom: 14 }}>
      <ImageFromUnsplash query={query} caption={caption} />
      {caption && (
        <div style={{ padding: '6px 14px 10px', fontSize: 11, color: C.muted, fontFamily: F.body, fontStyle: 'italic', borderTop: `1px solid ${C.border}` }}>
          {caption}
        </div>
      )}
    </div>
  );
}
