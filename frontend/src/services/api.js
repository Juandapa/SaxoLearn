const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function getToken() { return localStorage.getItem('saxo_token'); }

function extractErrorMessage(errBody, status) {
  if (!errBody) return `Error ${status}`;
  const d = errBody.detail;
  if (!d) return errBody.message || `Error ${status}`;
  if (typeof d === 'string') return d;
  if (Array.isArray(d)) {
    return d.map(e => {
      const field = Array.isArray(e.loc) ? e.loc[e.loc.length - 1] : 'campo';
      return `${field}: ${e.msg || 'inválido'}`;
    }).join('. ');
  }
  if (typeof d === 'object') {
    return d.msg || d.message || JSON.stringify(d);
  }
  return String(d);
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch (e) {
    throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté corriendo.');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(extractErrorMessage(err, res.status));
  }
  return res.json();
}

export const authService = {
  async register(name, email, password, level = 'beginner') {
    return request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, level }) });
  },
  async login(email, password) {
    return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  async getMe() { return request('/auth/me'); },
};

export const lessonsService = {
  async getAll(level = null, category = null) {
    const params = new URLSearchParams();
    if (level) params.set('level', level);
    if (category) params.set('category', category);
    return request(`/lessons/?${params}`);
  },
  async getBySlug(slug) { return request(`/lessons/${slug}`); },
};

export const progressService = {
  async getAll() { return request('/progress/'); },
  async getSummary() { return request('/progress/summary'); },
  async update(lesson_id, status, score = null, time_spent_minutes = null) {
    return request('/progress/update', { method: 'POST', body: JSON.stringify({ lesson_id, status, score, time_spent_minutes }) });
  },
};

export const assistantService = {
  async chat(message, session_id = null, lesson_context = null) {
    return request('/assistant/chat', { method: 'POST', body: JSON.stringify({ message, session_id, lesson_context }) });
  },
};

export const audioService = {
  async analyze(audioBlob, lesson_id = null, exercise_context = '', expected_notes = '') {
    const token = getToken();
    const form = new FormData();
    const ext = audioBlob.type.includes('webm') ? 'webm' : audioBlob.type.includes('ogg') ? 'ogg' : audioBlob.type.includes('mp4') ? 'm4a' : 'webm';
    form.append('file', audioBlob, `recording.${ext}`);
    if (lesson_id) form.append('lesson_id', lesson_id);
    if (exercise_context) form.append('exercise_context', exercise_context);
    if (expected_notes) form.append('expected_notes', expected_notes);
    let res;
    try {
      res = await fetch(`${BASE_URL}/audio/analyze`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
    } catch (e) {
      throw new Error('No se pudo conectar con el servidor.');
    }
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      throw new Error(extractErrorMessage(err, res.status));
    }
    return res.json();
  },
};

export const sheetsService = {
  async getAll() { return request('/sheets/'); },
  async create(data) { return request('/sheets/', { method: 'POST', body: JSON.stringify(data) }); },
  async update(id, data) { return request(`/sheets/${id}`, { method: 'PUT', body: JSON.stringify(data) }); },
  async delete(id) { return request(`/sheets/${id}`, { method: 'DELETE' }); },
};
