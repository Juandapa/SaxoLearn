import { useState, useEffect } from 'react';
import { C, F } from '../../utils/theme';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
function getToken() { return localStorage.getItem('saxo_token'); }
function getUser() { try { return JSON.parse(localStorage.getItem('saxo_user') || '{}'); } catch { return {}; } }

// Panel admin para añadir/editar partituras con archivo
function AdminPanel({ onClose, onSaved, editing = null }) {
  const empty = {
    title: '', composer: '', year: '', genre: 'Jazz',
    key_written: '', duration: '', description: '', tips: '',
    chords: '', difficulty: 'beginner', color: '#c8922a',
  };
  const [form, setForm] = useState(editing ? {
    title: editing.title || '', composer: editing.composer || '',
    year: editing.year || '', genre: editing.genre || 'Jazz',
    key_written: editing.key_written || '', duration: editing.duration || '',
    description: editing.description || '', tips: editing.tips || '',
    chords: editing.chords || '', difficulty: editing.difficulty || 'beginner',
    color: editing.color || '#c8922a',
  } : empty);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const save = async () => {
    if (!form.title.trim()) { setMsg('El título es obligatorio.'); return; }
    setSaving(true);
    setMsg('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) fd.append(k, k === 'year' ? String(parseInt(v) || '') : v);
      });
      if (file) fd.append('file', file);

      const url = editing
        ? `${API}/sheets/${editing.id}/upload`
        : `${API}/sheets/upload`;
      const method = editing ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.detail || `Error ${resp.status}`);
      }
      setMsg(editing ? '✅ Partitura actualizada.' : '✅ Partitura guardada.');
      if (!editing) {
        setForm(empty);
        setFile(null);
      }
      onSaved();
    } catch (e) {
      setMsg('❌ ' + (e.message || 'Error al guardar'));
    }
    setSaving(false);
  };

  const fields = [
    { key: 'title', label: 'Título *', placeholder: 'Ej: Autumn Leaves' },
    { key: 'composer', label: 'Compositor', placeholder: 'Ej: Joseph Kosma' },
    { key: 'year', label: 'Año', placeholder: 'Ej: 1945', type: 'number' },
    { key: 'key_written', label: 'Tonalidad (escrita)', placeholder: 'Ej: Mi menor' },
    { key: 'duration', label: 'Duración estimada', placeholder: 'Ej: 3–4 min' },
  ];

  return (
    <div style={{
      background: C.card, border: `1px solid ${C.gold}44`,
      borderRadius: 14, padding: 20, marginBottom: 24,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ fontFamily: F.serif, color: C.goldBr, fontSize: 15 }}>
          {editing ? '✏️ Editar partitura' : '➕ Agregar partitura'}
        </div>
        <button onClick={onClose} style={{
          background: 'transparent', border: 'none', color: C.muted,
          cursor: 'pointer', fontSize: 18,
        }}>×</button>
      </div>

      {/* Subida de archivo */}
      <div style={{
        marginBottom: 14, padding: 14,
        background: C.surface, borderRadius: 10,
        border: `1px dashed ${C.gold}55`,
      }}>
        <label style={{ fontSize: 11, color: C.muted, fontFamily: F.mono, display: 'block', marginBottom: 6 }}>
          ARCHIVO DE LA PARTITURA (PDF, JPG, PNG)
        </label>
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,application/pdf,image/*"
          onChange={(e) => setFile(e.target.files[0] || null)}
          style={{ width: '100%', color: C.text, fontFamily: F.body, fontSize: 12 }}
        />
        {file && (
          <div style={{ marginTop: 6, fontSize: 12, color: C.greenBr, fontFamily: F.body }}>
            ✓ Seleccionado: {file.name} ({(file.size / 1024).toFixed(0)} KB)
          </div>
        )}
        {editing?.file_original_name && !file && (
          <div style={{ marginTop: 6, fontSize: 12, color: C.muted, fontFamily: F.body }}>
            Archivo actual: {editing.file_original_name} {' '}
            <span style={{ fontSize: 11 }}>(deja vacío para no cambiarlo)</span>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
        {fields.map(f => (
          <div key={f.key}>
            <label style={{ fontSize: 11, color: C.muted, fontFamily: F.mono, display: 'block', marginBottom: 4 }}>
              {f.label}
            </label>
            <input
              type={f.type || 'text'}
              value={form[f.key]}
              onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
              placeholder={f.placeholder}
              style={{
                width: '100%', background: C.surface, border: `1px solid ${C.border}`,
                borderRadius: 7, padding: '7px 11px', color: C.text,
                fontSize: 13, fontFamily: F.body, outline: 'none', boxSizing: 'border-box',
              }}
            />
          </div>
        ))}
        <div>
          <label style={{ fontSize: 11, color: C.muted, fontFamily: F.mono, display: 'block', marginBottom: 4 }}>
            Género
          </label>
          <select
            value={form.genre}
            onChange={e => setForm(p => ({ ...p, genre: e.target.value }))}
            style={{
              width: '100%', background: C.surface, border: `1px solid ${C.border}`,
              borderRadius: 7, padding: '7px 11px', color: C.text,
              fontSize: 13, fontFamily: F.body, outline: 'none',
            }}
          >
            {['Jazz', 'Blues', 'Clásico', 'Jazz / Blues', 'Bossa Nova', 'Latinoamérica', 'Pop', 'Otro'].map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={{ fontSize: 11, color: C.muted, fontFamily: F.mono, display: 'block', marginBottom: 4 }}>
            Dificultad
          </label>
          <select
            value={form.difficulty}
            onChange={e => setForm(p => ({ ...p, difficulty: e.target.value }))}
            style={{
              width: '100%', background: C.surface, border: `1px solid ${C.border}`,
              borderRadius: 7, padding: '7px 11px', color: C.text,
              fontSize: 13, fontFamily: F.body, outline: 'none',
            }}
          >
            <option value="beginner">Principiante</option>
            <option value="intermediate">Intermedio</option>
            <option value="advanced">Avanzado</option>
          </select>
        </div>
      </div>

      {['description', 'tips', 'chords'].map(k => (
        <div key={k} style={{ marginBottom: 10 }}>
          <label style={{ fontSize: 11, color: C.muted, fontFamily: F.mono, display: 'block', marginBottom: 4 }}>
            {k === 'description' ? 'Descripción' : k === 'tips' ? 'Consejos' : 'Acordes'}
          </label>
          <textarea
            value={form[k]}
            onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
            placeholder={k === 'chords' ? 'Ej: Cmaj7–E7–Am–D7–G7' : ''}
            style={{
              width: '100%', minHeight: k === 'description' ? 70 : 50,
              background: C.surface, border: `1px solid ${C.border}`,
              borderRadius: 7, padding: '7px 11px', color: C.text,
              fontSize: 13, fontFamily: F.body, outline: 'none',
              resize: 'vertical', boxSizing: 'border-box',
            }}
          />
        </div>
      ))}

      {msg && (
        <div style={{
          fontSize: 13, color: msg.startsWith('✅') ? C.greenBr : C.redBr,
          fontFamily: F.body, marginBottom: 10,
        }}>{msg}</div>
      )}

      <button onClick={save} disabled={saving} style={{
        padding: '9px 24px', borderRadius: 9, border: `1px solid ${C.gold}`,
        background: C.gold + '22', color: C.gold,
        cursor: saving ? 'default' : 'pointer',
        fontFamily: F.serif, fontSize: 14, opacity: saving ? 0.7 : 1,
      }}>
        {saving ? 'Guardando...' : (editing ? '💾 Actualizar partitura' : '💾 Guardar partitura')}
      </button>
    </div>
  );
}

// Visor de archivo de partitura
function SheetFileViewer({ sheet }) {
  if (!sheet.file_path) {
    return (
      <div style={{
        background: C.surface, borderRadius: 10, padding: 30,
        border: `1px dashed ${C.border}`, textAlign: 'center',
        color: C.muted, fontFamily: F.body, fontSize: 13,
      }}>
        Esta partitura aún no tiene archivo adjunto.
      </div>
    );
  }
  const token = getToken();
  // Para imagen y PDF mostramos con autorización vía blob URL
  return <AuthorizedFile sheetId={sheet.id} fileType={sheet.file_type} fileName={sheet.file_original_name} />;
}

function AuthorizedFile({ sheetId, fileType, fileName }) {
  const [url, setUrl] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    let revoke;
    let active = true;
    (async () => {
      try {
        const resp = await fetch(`${API}/sheets/${sheetId}/file`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!resp.ok) throw new Error('No se pudo cargar el archivo');
        const blob = await resp.blob();
        const objUrl = URL.createObjectURL(blob);
        revoke = objUrl;
        if (active) setUrl(objUrl);
      } catch (e) {
        if (active) setErr(e.message || 'Error');
      }
    })();
    return () => {
      active = false;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [sheetId]);

  if (err) {
    return <div style={{ color: C.redBr, fontFamily: F.body, padding: 20 }}>⚠ {err}</div>;
  }
  if (!url) {
    return <div style={{ color: C.muted, fontFamily: F.body, padding: 20 }}>Cargando archivo...</div>;
  }
  if (fileType === 'pdf') {
    return (
      <div style={{ background: C.surface, borderRadius: 10, padding: 6, border: `1px solid ${C.border}` }}>
        <iframe
          src={url}
          title={fileName || 'partitura'}
          style={{ width: '100%', height: '70vh', border: 'none', borderRadius: 6, background: '#fff' }}
        />
        <div style={{ textAlign: 'right', marginTop: 6 }}>
          <a href={url} download={fileName || 'partitura.pdf'}
            style={{ fontFamily: F.body, fontSize: 12, color: C.gold, textDecoration: 'none' }}>
            ⬇ Descargar
          </a>
        </div>
      </div>
    );
  }
  return (
    <div style={{ background: C.surface, borderRadius: 10, padding: 10, border: `1px solid ${C.border}` }}>
      <img src={url} alt={fileName || 'partitura'}
        style={{ width: '100%', height: 'auto', borderRadius: 6, display: 'block' }} />
      <div style={{ textAlign: 'right', marginTop: 6 }}>
        <a href={url} download={fileName || 'partitura'}
          style={{ fontFamily: F.body, fontSize: 12, color: C.gold, textDecoration: 'none' }}>
          ⬇ Descargar
        </a>
      </div>
    </div>
  );
}

export default function SheetBank({ onBack }) {
  const [sheets, setSheets] = useState([]);
  const [filter, setFilter] = useState('Todos');
  const [sel, setSel] = useState(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [editing, setEditing] = useState(null);
  const user = getUser();
  const isAdmin = user?.role === 'admin';

  const load = async () => {
    try {
      const resp = await fetch(`${API}/sheets/`, { headers: { Authorization: `Bearer ${getToken()}` } });
      if (resp.ok) setSheets(await resp.json());
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta partitura? Esta acción no se puede deshacer.')) return;
    try {
      const resp = await fetch(`${API}/sheets/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (resp.ok) load();
    } catch {}
  };

  const genres = ['Todos', ...new Set(sheets.map(s => s.genre?.split('/')[0].trim()).filter(Boolean))];
  const filtered = filter === 'Todos' ? sheets : sheets.filter(s => s.genre?.toLowerCase().includes(filter.toLowerCase()));

  if (sel) return (
    <div style={{ minHeight: '100vh', background: C.bg }}>
      <div style={{
        background: C.surface, borderBottom: `1px solid ${C.border}`,
        padding: '13px 22px', display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <button onClick={() => setSel(null)} style={{
          background: 'transparent', border: `1px solid ${C.border}`, borderRadius: 7,
          padding: '5px 13px', color: C.muted, cursor: 'pointer',
          fontFamily: F.body, fontSize: 13,
        }}>← Volver</button>
        <div>
          <div style={{ fontFamily: F.serif, color: C.text, fontSize: 16 }}>{sel.title}</div>
          <div style={{ fontSize: 12, color: C.muted, fontFamily: F.body }}>
            {[sel.composer, sel.year, sel.key_written].filter(Boolean).join(' · ')}
          </div>
        </div>
      </div>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '24px 20px' }}>
        {sel.description && (
          <div style={{ fontSize: 14, color: C.muted, fontFamily: F.body, marginBottom: 16, lineHeight: 1.6 }}>
            {sel.description}
          </div>
        )}
        {sel.tips && (
          <div style={{
            background: C.gold + '11', borderLeft: `3px solid ${C.gold}`,
            borderRadius: '0 8px 8px 0', padding: '11px 15px',
            fontSize: 13, color: C.text, fontFamily: F.body, marginBottom: 16,
          }}>
            💡 {sel.tips}
          </div>
        )}
        {sel.chords && (
          <div style={{
            background: C.card, border: `1px solid ${C.border}`,
            borderRadius: 10, padding: '12px 16px', marginBottom: 16,
          }}>
            <div style={{ fontSize: 11, color: C.muted, fontFamily: F.mono, marginBottom: 6, letterSpacing: 1 }}>
              ACORDES
            </div>
            <div style={{ fontFamily: F.mono, color: C.gold, fontSize: 13 }}>{sel.chords}</div>
          </div>
        )}
        <SheetFileViewer sheet={sel} />
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: C.bg }}>
      <div style={{
        background: C.surface, borderBottom: `1px solid ${C.border}`,
        padding: '13px 22px', display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <button onClick={onBack} style={{
          background: 'transparent', border: `1px solid ${C.border}`, borderRadius: 7,
          padding: '5px 13px', color: C.muted, cursor: 'pointer',
          fontFamily: F.body, fontSize: 13,
        }}>← Volver</button>
        <div style={{ fontFamily: F.serif, color: C.text, fontSize: 17, flex: 1 }}>
          🎵 Banco de Partituras
        </div>
        {isAdmin && (
          <button onClick={() => { setShowAdmin(a => !a); setEditing(null); }} style={{
            padding: '6px 14px', borderRadius: 8,
            border: `1px solid ${C.gold}`,
            background: showAdmin ? C.gold + '33' : C.gold + '11',
            color: C.gold, cursor: 'pointer',
            fontFamily: F.serif, fontSize: 12,
          }}>
            {showAdmin ? '× Cerrar' : '⚙ Admin'}
          </button>
        )}
      </div>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '26px 20px' }}>
        {showAdmin && isAdmin && (
          <AdminPanel
            key={editing?.id || 'new'}
            editing={editing}
            onClose={() => { setShowAdmin(false); setEditing(null); }}
            onSaved={() => { load(); }}
          />
        )}

        <div style={{ display: 'flex', gap: 8, marginBottom: 22, flexWrap: 'wrap' }}>
          {genres.map(g => (
            <button key={g} onClick={() => setFilter(g)} style={{
              padding: '6px 16px', borderRadius: 18,
              border: `1px solid ${filter === g ? C.gold : C.border}`,
              background: filter === g ? C.gold + '22' : 'transparent',
              color: filter === g ? C.gold : C.muted, cursor: 'pointer',
              fontFamily: F.body, fontSize: 13, transition: 'all 0.2s',
            }}>{g}</button>
          ))}
        </div>

        {sheets.length === 0 && (
          <div style={{ textAlign: 'center', color: C.muted, fontFamily: F.body, padding: 40 }}>
            No hay partituras disponibles.{isAdmin ? ' Usa el panel Admin para agregar.' : ''}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: 16 }}>
          {filtered.map(sh => (
            <div key={sh.id} style={{
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 12, padding: 18, position: 'relative',
              transition: 'all 0.2s',
            }}>
              {isAdmin && (
                <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 4 }}>
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditing(sh); setShowAdmin(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    title="Editar"
                    style={{
                      padding: '3px 7px', borderRadius: 5,
                      border: `1px solid ${C.border}`, background: C.surface,
                      color: C.gold, cursor: 'pointer', fontSize: 11,
                    }}>✏️</button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(sh.id); }}
                    title="Eliminar"
                    style={{
                      padding: '3px 7px', borderRadius: 5,
                      border: `1px solid ${C.border}`, background: C.surface,
                      color: C.redBr, cursor: 'pointer', fontSize: 11,
                    }}>🗑</button>
                </div>
              )}
              <div onClick={() => setSel(sh)} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 9, paddingRight: isAdmin ? 60 : 0 }}>
                  <span style={{
                    fontSize: 11, padding: '3px 9px', borderRadius: 9,
                    background: (sh.color || C.gold) + '22',
                    color: sh.color || C.gold, fontFamily: F.body,
                  }}>{sh.genre}</span>
                  <span style={{ fontSize: 11, color: C.muted, fontFamily: F.mono }}>{sh.duration}</span>
                </div>
                <div style={{ fontFamily: F.serif, color: C.text, fontSize: 16, marginBottom: 3 }}>{sh.title}</div>
                <div style={{ fontSize: 12, color: C.muted, fontFamily: F.body, marginBottom: 9 }}>
                  {[sh.composer, sh.year, sh.key_written].filter(Boolean).join(' · ')}
                </div>
                {sh.description && (
                  <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.6, marginBottom: 12, fontFamily: F.body }}>
                    {sh.description.length > 110 ? sh.description.slice(0, 110) + '…' : sh.description}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: C.muted, fontFamily: F.mono }}>
                    {sh.file_path
                      ? (sh.file_type === 'pdf' ? '📄 PDF' : '🖼 Imagen')
                      : '— Sin archivo'}
                  </span>
                  <span style={{ fontSize: 11, color: sh.color || C.gold, fontFamily: F.serif }}>
                    Ver partitura →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
