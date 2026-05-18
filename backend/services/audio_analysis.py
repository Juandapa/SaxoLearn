"""
Análisis de audio para SaxoLearn.

- Detección de pitch con consolidación: solo cuenta notas estables (≥150ms)
- Retroalimentación pedagógica narrativa, sin estadísticas crudas para el usuario.
  La IA recibe los datos internamente, opina sobre la interpretación y CONECTA con la lección.
"""
import numpy as np
import os
import shutil
import subprocess
from typing import Optional

NOTE_NAMES_ES = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"]
# Alias: Sib = La#, Mib = Re#, etc.
NOTE_ALIASES = {
    "Sib": "La#", "Si♭": "La#", "Bb": "La#",
    "Mib": "Re#", "Mi♭": "Re#", "Eb": "Re#",
    "Lab": "Sol#", "La♭": "Sol#", "Ab": "Sol#",
    "Reb": "Do#", "Re♭": "Do#", "Db": "Do#",
    "Solb": "Fa#", "Sol♭": "Fa#", "Gb": "Fa#",
}

# Transposición: saxofón alto = -9 semitonos (suena una sexta mayor abajo)
ALTO_SAX_TRANSPOSE = -9
TENOR_SAX_TRANSPOSE = -14  # novena mayor abajo


def normalize_note_name(note_str):
    """Normaliza un nombre de nota quitando octava y resolviendo aliases."""
    name = "".join(c for c in note_str.strip() if not c.isdigit())
    return NOTE_ALIASES.get(name, name)


def transpose_note(note_name, semitones):
    """Transpone una nota por N semitonos. Retorna nombre sin octava."""
    name = normalize_note_name(note_name)
    if name not in NOTE_NAMES_ES:
        return name  # si no la reconoce, devolver tal cual
    idx = NOTE_NAMES_ES.index(name)
    new_idx = (idx + semitones) % 12
    return NOTE_NAMES_ES[new_idx]


def transpose_expected_notes(notes, semitones=ALTO_SAX_TRANSPOSE):
    """Transpone una lista de notas escritas a tono real (lo que el micrófono detecta)."""
    return [transpose_note(n, semitones) for n in notes]
A4_FREQ = 440.0
MIN_NOTE_DURATION_SEC = 0.15
HOP_LENGTH = 512


def freq_to_note(freq: float):
    if freq <= 0:
        return None, 0.0
    semitones = 12 * np.log2(freq / A4_FREQ)
    nearest = round(semitones)
    cents = (semitones - nearest) * 100
    note_idx = ((nearest + 69) % 12 + 12) % 12
    octave = (nearest + 69) // 12 - 1
    return f"{NOTE_NAMES_ES[note_idx]}{octave}", round(float(cents), 1)


def note_name_only(note_with_octave):
    if not note_with_octave:
        return ""
    return "".join(c for c in note_with_octave if not c.isdigit())


def compare_notes(detected, expected):
    """Compara notas detectadas vs esperadas con transposición automática.
    
    Estrategia tolerante:
    1. Deduplica consecutivas iguales (el micro a veces repite)
    2. Busca la mejor alineación (no posicional estricta)
    3. Verifica que todas las notas esperadas aparezcan en el orden correcto
    """
    if not expected:
        return {"score": 100, "correct": 0, "total": 0, "details": []}
    
    # Deduplicar consecutivas iguales en detected
    raw_detected = [note_name_only(n) for n in detected if n]
    deduped = []
    for n in raw_detected:
        if not deduped or deduped[-1] != n:
            deduped.append(n)
    
    expected_written = [normalize_note_name(n) for n in expected if n]
    expected_real = transpose_expected_notes(expected, ALTO_SAX_TRANSPOSE)
    
    # Buscar cada nota esperada en orden dentro de detected (subsequence matching)
    correct = 0
    details = []
    search_start = 0
    
    for i, (exp_w, exp_r) in enumerate(zip(expected_written, expected_real)):
        found = False
        found_note = "—"
        # Buscar desde la posición actual hacia adelante (permite notas extra entre medio)
        for j in range(search_start, len(deduped)):
            if deduped[j] == exp_r:
                found = True
                found_note = deduped[j]
                search_start = j + 1  # avanzar para la siguiente búsqueda
                correct += 1
                break
            # Tolerancia: si la nota está a 1 semitono de distancia, es "casi"
            # (no la marca como correcta pero sigue buscando)
        
        if not found:
            # Buscar si al menos apareció en algún lugar (no en orden)
            found_note = "—"
            for j in range(len(deduped)):
                if deduped[j] == exp_r:
                    found_note = deduped[j] + " (fuera de orden)"
                    break
        
        details.append({
            "position": i + 1,
            "expected_written": exp_w,
            "expected_real": exp_r,
            "detected": found_note,
            "correct": found
        })
    
    score = round((correct / len(expected_written)) * 100) if expected_written else 0
    return {
        "score": score,
        "correct": correct,
        "total": len(expected_written),
        "detected_deduped": deduped[:20],
        "details": details
    }


def consolidate_notes(frame_notes, sr, hop_length=HOP_LENGTH, min_duration=MIN_NOTE_DURATION_SEC):
    frames_per_sec = sr / hop_length
    min_frames = max(2, int(min_duration * frames_per_sec))
    consolidated = []
    if not frame_notes:
        return consolidated
    current_note_name = None
    current_count = 0
    octave_counter = {}

    def flush():
        nonlocal current_note_name, current_count, octave_counter
        if current_note_name is not None and current_count >= min_frames:
            most_common_octave = max(octave_counter.items(), key=lambda x: x[1])[0] if octave_counter else ""
            consolidated.append(f"{current_note_name}{most_common_octave}")
        current_note_name = None
        current_count = 0
        octave_counter = {}

    for item in frame_notes:
        if item is None:
            flush()
            continue
        _, note, _ = item
        name = note_name_only(note)
        octave = note[len(name):]
        if name == current_note_name:
            current_count += 1
            octave_counter[octave] = octave_counter.get(octave, 0) + 1
        else:
            flush()
            current_note_name = name
            current_count = 1
            octave_counter = {octave: 1}
    flush()
    return consolidated


def _empty_result(error_msg: str, duration: float = 0):
    return {
        "error": error_msg,
        "detected_notes": [], "avg_tuning_cents": 0,
        "tuning_quality": "no evaluada", "tempo": 0,
        "duration": round(duration, 2), "comparison": None,
        "total_notes_detected": 0,
    }


def _has_ffmpeg() -> bool:
    return shutil.which("ffmpeg") is not None


def _load_audio(file_path: str, sr: int = 22050):
    import warnings
    warnings.filterwarnings("ignore")
    import librosa
    last_err = None
    try:
        y, srr = librosa.load(file_path, sr=sr, mono=True)
        if len(y) > 0:
            return y, srr
    except Exception as e:
        last_err = e
    if _has_ffmpeg():
        wav_path = file_path + ".converted.wav"
        try:
            result = subprocess.run(
                ["ffmpeg", "-y", "-i", file_path, "-ar", str(sr), "-ac", "1", wav_path],
                capture_output=True, timeout=30
            )
            if result.returncode == 0 and os.path.exists(wav_path):
                y, srr = librosa.load(wav_path, sr=sr, mono=True)
                try:
                    os.remove(wav_path)
                except Exception:
                    pass
                if len(y) > 0:
                    return y, srr
        except Exception as e:
            last_err = e
            try:
                if os.path.exists(wav_path):
                    os.remove(wav_path)
            except Exception:
                pass
    msg = str(last_err)[:120] if last_err else "formato no soportado"
    if not _has_ffmpeg():
        msg += " (Sugerencia: instalar ffmpeg para soportar webm/ogg/m4a)"
    raise RuntimeError(msg)


async def analyze_audio(file_path: str, expected_notes=None) -> dict:
    try:
        import warnings
        warnings.filterwarnings("ignore")
        import librosa
    except ImportError:
        return _empty_result("librosa no está instalado.")

    try:
        y, sr = _load_audio(file_path, sr=22050)
    except Exception as e:
        return _empty_result(f"No se pudo leer el audio: {str(e)[:200]}")

    if len(y) == 0:
        return _empty_result("El audio está vacío.")

    duration = float(librosa.get_duration(y=y, sr=sr))
    if duration < 0.3:
        return _empty_result("Grabación muy corta. Toca al menos 1 segundo.", duration)

    frame_notes = []
    all_cents = []
    try:
        f0, voiced_flag, _ = librosa.pyin(
            y,
            fmin=float(librosa.note_to_hz("C3")),
            fmax=float(librosa.note_to_hz("C7")),
            sr=sr,
        )
        if f0 is not None and voiced_flag is not None:
            for i, (freq, voiced) in enumerate(zip(f0, voiced_flag)):
                if voiced and freq and not np.isnan(freq) and freq > 0:
                    note, cents = freq_to_note(float(freq))
                    if note:
                        frame_notes.append((i, note, cents))
                        all_cents.append(cents)
                    else:
                        frame_notes.append(None)
                else:
                    frame_notes.append(None)
    except Exception:
        pass

    consolidated = consolidate_notes(frame_notes, sr)

    # avg_cents: promedio CON signo (indica dirección general: alta o baja)
    avg_cents = round(float(np.mean(all_cents)), 1) if all_cents else 0.0
    # avg_abs_cents: promedio de desviación ABSOLUTA (indica cuánto se desvía sin importar dirección)
    # Este es el indicador REAL de calidad de afinación
    avg_abs_cents = round(float(np.mean([abs(c) for c in all_cents])), 1) if all_cents else 0.0
    # max_cents: la peor desviación detectada
    max_cents = round(float(max([abs(c) for c in all_cents])), 1) if all_cents else 0.0

    # Umbrales basados en desviación absoluta promedio (más honesto)
    if avg_abs_cents < 5:
        tuning_quality = "excelente"
    elif avg_abs_cents < 12:
        tuning_quality = "buena"
    elif avg_abs_cents < 20:
        tuning_quality = "aceptable"
    elif avg_abs_cents < 35:
        tuning_quality = "irregular"
    else:
        tuning_quality = "mejorable"

    tempo = 0.0
    try:
        tempo_val, _ = librosa.beat.beat_track(y=y, sr=sr)
        if hasattr(tempo_val, "__len__") and len(tempo_val) > 0:
            tempo = round(float(tempo_val[0]), 1)
        elif isinstance(tempo_val, (int, float)):
            tempo = round(float(tempo_val), 1)
    except Exception:
        tempo = 0.0

    comparison = compare_notes(consolidated, expected_notes) if expected_notes else None

    return {
        "duration": round(duration, 2),
        "detected_notes": consolidated[:20],
        "avg_tuning_cents": avg_cents,
        "avg_abs_tuning_cents": avg_abs_cents,
        "max_deviation_cents": max_cents,
        "tuning_quality": tuning_quality,
        "tempo": tempo,
        "total_notes_detected": len(consolidated),
        "comparison": comparison,
        "error": None,
    }


def _tuning_phrase(avg_cents: float, total: int, avg_abs_cents: float = None) -> str:
    """Devuelve descripción narrativa de la afinación basada en desviación absoluta real."""
    if total == 0:
        return ""
    # Usar desviación absoluta si está disponible, si no usar abs del promedio con signo
    a = avg_abs_cents if avg_abs_cents is not None else abs(avg_cents)
    direction = "alta" if avg_cents > 0 else "baja"
    if a < 5:
        return "muy centrada, nivel excelente"
    if a < 12:
        return f"bastante estable, con leve tendencia {direction} que puedes mejorar"
    if a < 20:
        if direction == "alta":
            return "un poco alta en general, intenta relajar la embocadura ligeramente"
        return "un poco baja en general, necesitas más soporte de aire desde el diafragma"
    if a < 35:
        if direction == "alta":
            return "claramente alta, revisa la posición de la boquilla y relaja la mandíbula"
        return "claramente baja, asegúrate de tener buen soporte diafragmático y revisa la caña"
    return f"con desviaciones importantes, la afinación fluctúa mucho — practica notas largas con el afinador"


def _fallback_feedback(analysis: dict, lesson_context: str = "") -> str:
    """Retroalimentación didáctica narrativa cuando la IA no está disponible.
    Conecta con la lección si se da contexto. No menciona números."""
    avg_cents = analysis.get("avg_tuning_cents", 0)
    detected = analysis.get("detected_notes", [])
    total = analysis.get("total_notes_detected", 0)

    if total == 0:
        return ("🎤 No alcancé a captar notas claras. Acerca el micrófono al pabellón del saxofón, "
                "respira profundo y sostén cada nota con aire firme. Vuelve a intentarlo cuando quieras.")

    parts = []

    # Comentario sobre la interpretación
    if total >= 6:
        parts.append("🎵 Buen recorrido por varias notas, se nota que tienes constancia en el sonido.")
    elif total >= 3:
        parts.append("🎵 Toca de notas decente. Te animo a sostenerlas un poco más para que se escuchen más definidas.")
    else:
        parts.append("🎵 Buen comienzo. Trata de sostener cada nota con más apoyo de aire para que se escuche con cuerpo.")

    # Afinación
    tphrase = _tuning_phrase(avg_cents, total, analysis.get("avg_abs_tuning_cents"))
    if tphrase:
        if "centrada" in tphrase or "estable" in tphrase:
            parts.append("Tu afinación se escuchó " + tphrase + ", muy buen control del aire. ✨")
        elif "alta" in tphrase:
            parts.append("Tu afinación se escuchó " + tphrase + ". Prueba relajar un poco la embocadura o sacar levemente la boquilla del corcho del cuello.")
        elif "baja" in tphrase:
            parts.append("Tu afinación se escuchó " + tphrase + ". Refuerza el apoyo del diafragma y, si hace falta, mete un poco más la boquilla en el corcho.")

    # Cierre conectado con la lección (si hay contexto)
    if lesson_context:
        parts.append("Sigue aplicando lo que viste en esta lección, cada repetición construye memoria muscular y oído. 🎷")
    else:
        parts.append("Sigue practicando con calma, vas por buen camino. 🎷")
    return " ".join(parts)


async def generate_feedback(analysis: dict, exercise_context: str = "", user_level: str = "beginner") -> str:
    """Genera retroalimentación pedagógica narrativa usando IA, con fallback didáctico.

    `exercise_context` es ahora el CONTEXTO DE LA LECCIÓN (título y descripción),
    no un ejercicio específico que el usuario tenía que tocar.
    """
    import httpx
    import config

    if analysis.get("error"):
        return f"⚠️ No se pudo analizar el audio: {analysis['error']}"

    if not config.OLLAMA_URL or ("localhost:11434" in config.OLLAMA_URL and not _has_ollama_running()):
        return _fallback_feedback(analysis, exercise_context)

    avg_cents = analysis.get("avg_tuning_cents", 0)
    avg_abs_cents = analysis.get("avg_abs_tuning_cents", abs(avg_cents))
    max_dev = analysis.get("max_deviation_cents", 0)
    detected = analysis.get("detected_notes", [])
    total = analysis.get("total_notes_detected", 0)
    tuning_phrase = _tuning_phrase(avg_cents, total, avg_abs_cents) or "no evaluable"

    internal_lines = []
    internal_lines.append(f"- Lección donde se grabó: {exercise_context or 'lección de saxofón'}")
    if total > 0:
        internal_lines.append(f"- Notas que se escucharon (orden aproximado): {', '.join(detected[:15])}")
        internal_lines.append(f"- Total aproximado de notas estables: {total}")
        internal_lines.append(f"- Desviación promedio real (absoluta): {avg_abs_cents} cents")
        internal_lines.append(f"- Peor desviación detectada: {max_dev} cents")
    else:
        internal_lines.append("- No se detectaron notas estables.")
    internal_lines.append(f"- Calidad de afinación percibida: {tuning_phrase}")

    # Si hay comparación con notas esperadas, incluirla
    comparison = analysis.get("comparison")
    has_comparison = comparison and comparison.get("total", 0) > 0
    if has_comparison:
        internal_lines.append(f"- NOTAS ESPERADAS: el ejercicio pedía tocar una secuencia específica en saxofón alto.")
        internal_lines.append(f"- IMPORTANTE: El estudiante escribe las notas como saxofonista (notación escrita). El micrófono detecta el tono REAL (transpuesto). La comparación ya está hecha correctamente.")
        internal_lines.append(f"- Aciertos: {comparison['correct']} de {comparison['total']}")
        for d in comparison.get("details", []):
            status = "✓" if d["correct"] else "✗"
            exp_w = d.get("expected_written", d.get("expected", "?"))
            exp_r = d.get("expected_real", "?")
            det = d.get("detected", "—")
            internal_lines.append(f"  {status} Nota {d['position']}: escrita={exp_w}, real esperada={exp_r}, detectada={det}")

    internal_summary = "\n".join(internal_lines)

    if has_comparison:
        prompt = f"""Eres Saxi, profesor de saxofón cercano, motivador y experto. Acabas de escuchar la grabación de un estudiante de nivel {user_level} que debía tocar una secuencia de notas específica en saxofón alto.

Datos internos de tu análisis (NO los menciones como datos crudos al estudiante):
{internal_summary}

REGLAS ESTRICTAS DE TU RESPUESTA:
- Usa SIEMPRE los nombres de notas ESCRITAS (la columna "escrita") al hablar con el estudiante, NUNCA los nombres de tono real. El estudiante piensa en Do, Re, Mi — no en Mi♭, Fa, Sol.
- Indica claramente si tocó las notas correctas o no. Di cuáles acertó y cuáles falló por nombre.
- Si acertó todas, felicítalo con entusiasmo.
- Si falló algunas, dile cuáles fueron y sugiere revisarlas. Sé específico pero amable.
- Comenta brevemente la afinación de forma cualitativa (sin números de cents). Si la desviación absoluta es mayor a 12, señálalo.
- NO menciones porcentajes, estadísticas, datos técnicos crudos ni la transposición.
- Termina con una frase de aliento.
- Tono cercano y motivador. 1-2 emojis pertinentes (🎷 🎵 ✨ 👏 💪 🎯).
- Entre 3 y 5 oraciones. En español natural, claro y didáctico.
- Responde directamente con la retroalimentación, sin introducción ni saludo formal."""
    else:
        prompt = f"""Eres Saxi, profesor de saxofón cercano, motivador y experto. Acabas de escuchar la grabación libre de un estudiante de nivel {user_level} dentro de una lección. El estudiante eligió libremente qué tocar relacionado con esta lección, no había un ejercicio específico que tuviera que ejecutar.

Datos internos de tu análisis (NO los menciones literalmente al estudiante):
{internal_summary}

REGLAS ESTRICTAS DE TU RESPUESTA:
- Habla de forma humana y conversacional, como si estuvieras a su lado en la clase.
- NO menciones números: ni cents, ni BPM, ni segundos, ni cuántas notas detectaste, ni porcentajes.
- NO digas "tocaste X de Y notas correctas" ni cosas similares. Habla en cualidades, no en cantidades.
- NO supongas que tenía que tocar una secuencia específica; él escogió libremente qué interpretar.
- SÍ puedes hablar de la afinación de forma cualitativa (centrada, ligeramente alta, ligeramente baja, etc.) pero sin números.
- Comenta brevemente cómo sonó su interpretación (sonido firme, control, articulación, fluidez).
- CONECTA tu comentario con el tema de la lección donde grabó: relaciona lo que escuchaste con lo que se enseña en esa lección y da una recomendación que tenga sentido para esa temática (por ejemplo, si la lección era de respiración, comenta su apoyo de aire; si era de digitación, comenta la nitidez de las notas; si era de afinación, enfócate en eso, etc.).
- Termina con una frase de aliento que invite a seguir practicando.
- Tono cercano y motivador. Puedes usar uno o dos emojis pertinentes (🎷 🎵 ✨ 👏 💪 🎯) sin abusar.
- Entre 3 y 5 oraciones. En español natural, claro y didáctico.
- Responde directamente con la retroalimentación, sin introducción ni saludo formal."""

    try:
        is_groq = "groq.com" in config.OLLAMA_URL
        if is_groq and config.GROQ_API_KEY:
            async with httpx.AsyncClient(timeout=20) as client:
                resp = await client.post(
                    config.OLLAMA_URL,
                    headers={
                        "Authorization": f"Bearer {config.GROQ_API_KEY}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": config.OLLAMA_MODEL,
                        "messages": [{"role": "user", "content": prompt}],
                        "max_tokens": 350,
                        "temperature": 0.7,
                    },
                )
                resp.raise_for_status()
                return resp.json()["choices"][0]["message"]["content"].strip()
        else:
            async with httpx.AsyncClient(timeout=15) as client:
                resp = await client.post(
                    config.OLLAMA_URL,
                    json={
                        "model": config.OLLAMA_MODEL,
                        "messages": [{"role": "user", "content": prompt}],
                        "stream": False,
                    },
                )
                resp.raise_for_status()
                return resp.json()["message"]["content"].strip()
    except Exception:
        return _fallback_feedback(analysis, exercise_context)


def _has_ollama_running() -> bool:
    try:
        import httpx
        r = httpx.get("http://localhost:11434/api/tags", timeout=1.0)
        return r.status_code == 200
    except Exception:
        return False
