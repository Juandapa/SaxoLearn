import { C, F } from '../../utils/theme';

/**
 * Tabla de digitaciones del saxofón alto (Eb).
 * Cobertura: Sib3 (grave) hasta Do6 (agudo).
 * Los super agudos (Do#6 en adelante) están pendientes de revisión.
 *
 * Llaves disponibles en el diagrama:
 *   oct        : llave de octava
 *   front_f    : Fa frontal (sobre L1, para Fa agudo)
 *   l1, l2, l3 : perlas grandes mano izquierda (índice, medio, anular)
 *   bis        : Sib bis (botoncito junto a L1)
 *   mi_alto    : palanca lateral derecha #1 (Mi alto / E altísimo)
 *   do_lat     : palanca lateral derecha #2 (Do lateral / C alternativo)
 *   sib_lat    : palanca lateral derecha #3 (Sib lateral)
 *   r1, r2, r3 : perlas grandes mano derecha
 *   fa_sost_lat: palanca lateral derecha junto a R3 (Fa# lateral)
 *   g_sh       : llave Sol# del cluster meñique izq
 *   si_b       : llave Si grave del cluster meñique izq
 *   sib_b      : llave Sib grave del cluster meñique izq
 *   do_sost_b  : llave Do# grave del cluster meñique izq
 *   eb         : llave Mib (Re#) grave del meñique der
 *   do_b       : llave Do grave del meñique der
 */

// Helper para crear digitación con valores por defecto
const D = (overrides = {}) => ({
  oct: false, front_f: false,
  l1: false, bis: false, l2: false, l3: false,
  mi_alto: false, do_lat: false, sib_lat: false,
  r1: false, r2: false, r3: false, fa_sost_lat: false,
  g_sh: false, si_b: false, sib_b: false, do_sost_b: false,
  eb: false, do_b: false,
  ...overrides,
});

// ========== Digitaciones base ==========
// GRAVES
const FING_SIB3   = D({ l1:true, l2:true, l3:true, r1:true, r2:true, r3:true, sib_b:true });
const FING_SI3    = D({ l1:true, l2:true, l3:true, r1:true, r2:true, r3:true, si_b:true });
const FING_DO     = D({ l1:true, l2:true, l3:true, r1:true, r2:true, r3:true, do_b:true });
const FING_DOSOST = D({ l1:true, l2:true, l3:true, r1:true, r2:true, r3:true, do_sost_b:true });
const FING_RE     = D({ l1:true, l2:true, l3:true, r1:true, r2:true, r3:true });
const FING_RESOST = D({ l1:true, l2:true, l3:true, r1:true, r2:true, r3:true, eb:true });
const FING_MI     = D({ l1:true, l2:true, l3:true, r1:true, r2:true });
const FING_FA     = D({ l1:true, l2:true, l3:true, r1:true });
const FING_FASOST = D({ l1:true, l2:true, l3:true, r1:true, r3:true });

// MEDIOS
const FING_SOL    = D({ l1:true, l2:true, l3:true });
const FING_SOLSOST= D({ l1:true, l2:true, l3:true, g_sh:true });
const FING_LA     = D({ l1:true, l2:true });
const FING_SIB    = D({ l1:true, l2:true, sib_lat:true });
const FING_SIB_BIS= D({ l1:true, bis:true });
const FING_SI     = D({ l1:true });
const FING_DO5    = D({ l2:true });
const FING_DOSOST5= D({ oct:true });
const FING_RE5    = D({ oct:true, l1:true, l2:true, l3:true, r1:true, r2:true, r3:true });
const FING_RESOST5= D({ oct:true, l1:true, l2:true, l3:true, r1:true, r2:true, r3:true, eb:true });

// AGUDOS
const FING_MI5    = D({ oct:true, l1:true, l2:true, l3:true, r1:true, r2:true });
const FING_FA5    = D({ oct:true, l1:true, l2:true, l3:true, r1:true });
const FING_FASOST5= D({ oct:true, l1:true, l2:true, l3:true, r1:true, r3:true });
const FING_SOL5   = D({ oct:true, l1:true, l2:true, l3:true });
const FING_SOLSOST5=D({ oct:true, l1:true, l2:true, l3:true, g_sh:true });
const FING_LA5    = D({ oct:true, l1:true, l2:true });
const FING_SIB5   = D({ oct:true, l1:true, l2:true, sib_lat:true });
const FING_SI5    = D({ oct:true, l1:true });
const FING_DO6    = D({ oct:true, l2:true });

// ========== Diccionario por nombre (incluye nombres enarmónicos) ==========
const FING_DATA = {
  // Graves
  'Sib3': FING_SIB3, 'La#3': FING_SIB3, 'Lab3': FING_SIB3,
  'Si3': FING_SI3,
  'Do': FING_DO, 'Do4': FING_DO, 'Si#3': FING_DO,
  'Do#': FING_DOSOST, 'Do#4': FING_DOSOST, 'Réb': FING_DOSOST, 'Réb4': FING_DOSOST, 'Reb': FING_DOSOST,
  'Re': FING_RE, 'Re4': FING_RE,
  'Re#': FING_RESOST, 'Re#4': FING_RESOST, 'Mib': FING_RESOST, 'Mib4': FING_RESOST,
  'Mi': FING_MI, 'Mi4': FING_MI, 'Fab4': FING_MI,
  'Fa': FING_FA, 'Fa4': FING_FA, 'Mi#4': FING_FA,
  'Fa#': FING_FASOST, 'Fa#4': FING_FASOST, 'Solb': FING_FASOST, 'Solb4': FING_FASOST,

  // Medios
  'Sol': FING_SOL, 'Sol4': FING_SOL,
  'Sol#': FING_SOLSOST, 'Sol#4': FING_SOLSOST, 'Lab': FING_SOLSOST, 'Lab4': FING_SOLSOST,
  'La': FING_LA, 'La4': FING_LA,
  'La#': FING_SIB, 'La#4': FING_SIB, 'Sib': FING_SIB, 'Sib4': FING_SIB,
  'Sib_bis': FING_SIB_BIS, 'La#_bis': FING_SIB_BIS,
  'Si': FING_SI, 'Si4': FING_SI,
  'Do5': FING_DO5, 'Si#4': FING_DO5,
  'Do#5': FING_DOSOST5, 'Réb5': FING_DOSOST5, 'Reb5': FING_DOSOST5,
  'Re5': FING_RE5,
  'Re#5': FING_RESOST5, 'Mib5': FING_RESOST5,

  // Agudos
  'Mi5': FING_MI5, 'Fab5': FING_MI5,
  'Fa5': FING_FA5, 'Mi#5': FING_FA5,
  'Fa#5': FING_FASOST5, 'Solb5': FING_FASOST5,
  'Sol5': FING_SOL5,
  'Sol#5': FING_SOLSOST5, 'Lab5': FING_SOLSOST5,
  'La5': FING_LA5,
  'La#5': FING_SIB5, 'Sib5': FING_SIB5,
  'Si5': FING_SI5,
  'Do6': FING_DO6, 'Si#5': FING_DO6,
};

// Etiquetas legibles
const NOTE_LABELS = {
  'Sib3': 'Sib3 / La#3 (grave)',
  'Si3':  'Si grave (B3)',
  'Do':   'Do (C4)',
  'Do4':  'Do (C4)',
  'Do#':  'Do# / Réb (C#4)',
  'Do#4': 'Do# / Réb (C#4)',
  'Re':   'Re (D4)',
  'Re4':  'Re (D4)',
  'Re#':  'Re# / Mib (D#4)',
  'Re#4': 'Re# / Mib (D#4)',
  'Mi':   'Mi (E4)',
  'Mi4':  'Mi (E4)',
  'Fa':   'Fa (F4)',
  'Fa4':  'Fa (F4)',
  'Fa#':  'Fa# / Solb (F#4)',
  'Fa#4': 'Fa# / Solb (F#4)',
  'Sol':  'Sol (G4)',
  'Sol4': 'Sol (G4)',
  'Sol#': 'Sol# / Lab (G#4)',
  'Sol#4':'Sol# / Lab (G#4)',
  'La':   'La (A4)',
  'La4':  'La (A4)',
  'La#':  'La# / Sib (A#4)',
  'La#4': 'La# / Sib (A#4)',
  'Sib':  'Sib / La# (A#4)',
  'Sib4': 'Sib / La# (A#4)',
  'Sib_bis': 'Sib (digitación bis)',
  'Si':   'Si (B4)',
  'Si4':  'Si (B4)',
  'Do5':  'Do (C5)',
  'Do#5': 'Do# / Réb (C#5)',
  'Re5':  'Re (D5)',
  'Re#5': 'Re# / Mib (D#5)',
  'Mi5':  'Mi (E5)',
  'Fa5':  'Fa (F5)',
  'Fa#5': 'Fa# / Solb (F#5)',
  'Sol5': 'Sol (G5)',
  'Sol#5':'Sol# / Lab (G#5)',
  'La5':  'La (A5)',
  'La#5': 'La# / Sib (A#5)',
  'Sib5': 'Sib / La# (A#5)',
  'Si5':  'Si (B5)',
  'Do6':  'Do (C6)',
};

// ========== Componente SVG ==========
export default function FingeringDiagram({ note }) {
  const d = FING_DATA[note];
  if (!d) {
    return (
      <div style={{ textAlign: 'center', padding: 16, color: C.muted, fontSize: 12, fontFamily: F.body }}>
        Digitación no disponible<br />
        <span style={{ fontSize: 10 }}>para la nota "{note}"</span>
      </div>
    );
  }

  const ON = C.gold, ONS = C.goldBr, OFF = '#141430', OFFS = '#2a2a50';
  const colorOn = (k) => d[k] ? ON : OFF;
  const colorStroke = (k) => d[k] ? ONS : OFFS;
  const strokeWidth = (k) => d[k] ? 2 : 1;
  const textColor = (k) => d[k] ? '#1a0800' : C.muted;
  const fontWeight = (k) => d[k] ? '700' : '400';
  const tagColor = (k) => d[k] ? C.gold : C.muted;

  const Pearl = ({ cx, cy, k, label, r = 13 }) => (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={colorOn(k)} stroke={colorStroke(k)} strokeWidth={strokeWidth(k)} />
      <text x={cx} y={cy + 3} textAnchor="middle" fontSize="9" fill={textColor(k)} fontFamily={F.body} fontWeight={fontWeight(k)}>{label}</text>
    </g>
  );
  const SmallKey = ({ cx, cy, k, label }) => (
    <g>
      <circle cx={cx} cy={cy} r="9" fill={colorOn(k)} stroke={colorStroke(k)} strokeWidth={strokeWidth(k)} />
      <text x={cx} y={cy + 2} textAnchor="middle" fontSize="7" fill={textColor(k)} fontFamily={F.body} fontWeight={fontWeight(k)}>{label}</text>
    </g>
  );
  const Pill = ({ cx, cy, w, h, k, label }) => (
    <g>
      <rect x={cx - w/2} y={cy - h/2} width={w} height={h} rx={h/2} fill={colorOn(k)} stroke={colorStroke(k)} strokeWidth={strokeWidth(k)} />
      <text x={cx + w/2 + 4} y={cy + 3} fontSize="7" fill={tagColor(k)} fontFamily={F.body} fontWeight={fontWeight(k)}>{label}</text>
    </g>
  );

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width="240" height="360" viewBox="0 0 240 360" style={{ display: 'block', margin: '0 auto' }}>
        {/* Fondo + cuerpo */}
        <rect x="0" y="0" width="240" height="360" rx="14" fill={C.surface} stroke={C.border} />
        <rect x="100" y="40" width="40" height="280" rx="8" fill={C.bg} stroke={OFFS} strokeWidth="1.2" />

        {/* Boquilla */}
        <rect x="106" y="14" width="28" height="20" rx="4" fill={C.border} stroke={OFFS} />
        <text x="120" y="9" textAnchor="middle" fontSize="8" fill={C.muted} fontFamily={F.body}>boquilla</text>

        {/* IZQ / DER */}
        <text x="60" y="50" textAnchor="middle" fontSize="9" fill={C.muted} fontFamily={F.body}>IZQ.</text>
        <text x="180" y="50" textAnchor="middle" fontSize="9" fill={C.muted} fontFamily={F.body}>DER.</text>

        {/* Llave de octava */}
        <g>
          <ellipse cx="80" cy="62" rx="14" ry="9" fill={colorOn('oct')} stroke={colorStroke('oct')} strokeWidth={strokeWidth('oct')} />
          <text x="80" y="65" textAnchor="middle" fontSize="8" fill={textColor('oct')} fontFamily={F.body} fontWeight={fontWeight('oct')}>8va</text>
        </g>

        {/* Front F */}
        <g>
          <circle cx="120" cy="76" r="7" fill={colorOn('front_f')} stroke={colorStroke('front_f')} strokeWidth={strokeWidth('front_f')} />
          <text x="120" y="79" textAnchor="middle" fontSize="7" fill={textColor('front_f')} fontFamily={F.body} fontWeight={fontWeight('front_f')}>F</text>
        </g>

        {/* L1, L2, L3 */}
        <Pearl cx={120} cy={100} k="l1" label="1" />
        <Pearl cx={120} cy={135} k="l2" label="2" />
        <Pearl cx={120} cy={170} k="l3" label="3" />

        {/* Bis */}
        <g>
          <circle cx="138" cy="115" r="5" fill={colorOn('bis')} stroke={colorStroke('bis')} strokeWidth={strokeWidth('bis')} />
          <text x="148" y="118" fontSize="7" fill={tagColor('bis')} fontFamily={F.body} fontWeight={fontWeight('bis')}>bis</text>
        </g>

        {/* Laterales derechas */}
        <Pill cx={159} cy={97} w={22} h={11} k="mi_alto" label="Mi alto" />
        <Pill cx={159} cy={123} w={22} h={11} k="do_lat" label="Do lat" />
        <Pill cx={159} cy={149} w={22} h={11} k="sib_lat" label="Sib lat" />

        {/* Separador */}
        <line x1="120" y1="195" x2="120" y2="225" stroke={C.border} strokeDasharray="3,3" />

        {/* R1, R2, R3 */}
        <Pearl cx={120} cy={240} k="r1" label="1" />
        <Pearl cx={120} cy={270} k="r2" label="2" />
        <Pearl cx={120} cy={300} k="r3" label="3" />

        {/* Fa# lateral */}
        <Pill cx={159} cy={300} w={22} h={11} k="fa_sost_lat" label="F# lat" />

        {/* Cluster meñique izq */}
        <SmallKey cx={60} cy={245} k="g_sh" label="G#" />
        <SmallKey cx={60} cy={268} k="si_b" label="Si b" />
        <SmallKey cx={60} cy={291} k="sib_b" label="Sib b" />
        <SmallKey cx={60} cy={314} k="do_sost_b" label="Do#b" />
        <text x="60" y="340" textAnchor="middle" fontSize="8" fill={C.muted} fontFamily={F.body}>meñique izq</text>

        {/* Cluster meñique der */}
        <SmallKey cx={200} cy={268} k="eb" label="Eb" />
        <SmallKey cx={200} cy={291} k="do_b" label="Do b" />
        <text x="200" y="340" textAnchor="middle" fontSize="8" fill={C.muted} fontFamily={F.body}>meñique der</text>

        {/* Leyenda */}
        <circle cx="35" cy="350" r="5" fill={ON} stroke={ONS} strokeWidth="1.5" />
        <text x="44" y="353" fontSize="8" fill={C.muted} fontFamily={F.body}>presionar</text>
        <circle cx="135" cy="350" r="5" fill={OFF} stroke={OFFS} />
        <text x="144" y="353" fontSize="8" fill={C.muted} fontFamily={F.body}>levantar</text>
      </svg>
      <div style={{ fontFamily: F.serif, color: C.gold, fontSize: 14, marginTop: 4 }}>
        {NOTE_LABELS[note] || note}
      </div>
    </div>
  );
}
