import os
import json
import tempfile
import traceback
from fastapi import APIRouter, Depends, File, UploadFile, Form, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
from models.user import User
from models.recording import Recording
from routers.auth import get_current_user
from services.audio_analysis import analyze_audio, generate_feedback

router = APIRouter(prefix="/audio", tags=["Audio"])


def _parse_expected_notes(raw: Optional[str]):
    if not raw or not raw.strip():
        return None
    raw = raw.strip()
    if raw.startswith("["):
        try:
            arr = json.loads(raw)
            if isinstance(arr, list):
                return [str(n).strip() for n in arr if str(n).strip()]
        except Exception:
            pass
    return [n.strip() for n in raw.split(",") if n.strip()]


@router.post("/analyze")
async def analyze_audio_endpoint(
    file: UploadFile = File(...),
    lesson_id: Optional[int] = Form(None),
    exercise_context: Optional[str] = Form(""),
    expected_notes: Optional[str] = Form(""),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ct = (file.content_type or "").lower()
    fname = (file.filename or "").lower()
    if "webm" in ct or fname.endswith(".webm"):
        suffix = ".webm"
    elif "ogg" in ct or fname.endswith(".ogg"):
        suffix = ".ogg"
    elif "mp4" in ct or "m4a" in ct or fname.endswith((".mp4", ".m4a")):
        suffix = ".m4a"
    elif "wav" in ct or fname.endswith(".wav"):
        suffix = ".wav"
    else:
        suffix = ".webm"

    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    tmp_name = tmp.name
    try:
        content = await file.read()
        if len(content) == 0:
            raise HTTPException(status_code=400, detail="El archivo de audio está vacío.")
        tmp.write(content)
        tmp.close()

        expected = _parse_expected_notes(expected_notes)

        try:
            analysis = await analyze_audio(tmp_name, expected_notes=expected)
        except Exception as e:
            traceback.print_exc()
            analysis = {
                "error": f"Falló el análisis: {str(e)[:200]}",
                "detected_notes": [], "avg_tuning_cents": 0,
                "tuning_quality": "no evaluada", "tempo": 0,
                "duration": 0, "comparison": None, "total_notes_detected": 0,
            }

        try:
            level_val = current_user.level.value if hasattr(current_user.level, "value") else str(current_user.level)
            feedback = await generate_feedback(analysis, exercise_context=exercise_context or "", user_level=level_val)
        except Exception:
            traceback.print_exc()
            feedback = "No se pudo generar retroalimentación automática."

        try:
            rec = Recording(
                user_id=current_user.id,
                lesson_id=lesson_id,
                duration_seconds=analysis.get("duration", 0),
                tuning_cents=analysis.get("avg_tuning_cents", 0),
                detected_tempo=analysis.get("tempo", 0),
                analysis_result=analysis,
                feedback=feedback,
            )
            db.add(rec)
            db.commit()
        except Exception:
            db.rollback()

        return {"analysis": analysis, "feedback": feedback}

    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error procesando audio: {str(e)[:200]}")
    finally:
        try:
            if os.path.exists(tmp_name):
                os.unlink(tmp_name)
        except Exception:
            pass
