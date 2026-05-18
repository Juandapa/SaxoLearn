import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List, Any
from database import get_db
from models.lesson import Lesson, LessonLevel, LessonCategory
from models.user import UserRole
from routers.auth import get_current_user
from models.user import User

router = APIRouter(prefix="/lessons", tags=["Lecciones"])

# Carpeta donde se guardan las imágenes de las lecciones (subidas por admin)
LESSON_IMG_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads", "lesson_images")
os.makedirs(LESSON_IMG_DIR, exist_ok=True)

ALLOWED_IMAGE_EXTS = {"jpg", "jpeg", "png", "gif", "webp"}
MAX_IMAGE_SIZE_MB = 5


def _require_admin(user: User):
    if user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Solo administradores pueden hacer esto.")


class LessonResponse(BaseModel):
    id: int
    title: str
    slug: str
    description: Optional[str]
    subtitle: Optional[str]
    level: LessonLevel
    category: LessonCategory
    order_index: int
    duration_minutes: int
    is_published: bool
    model_config = {"from_attributes": True}


class LessonDetail(LessonResponse):
    content: Optional[Any]
    practice: Optional[Any]
    tips: Optional[Any]
    review_questions: Optional[Any]
    ai_context: Optional[str]
    icon: Optional[str] = None


class LessonUpdate(BaseModel):
    """Cualquier campo puede actualizarse desde el panel admin."""
    title: Optional[str] = None
    subtitle: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    ai_context: Optional[str] = None
    content: Optional[Any] = None
    practice: Optional[Any] = None
    tips: Optional[Any] = None
    review_questions: Optional[Any] = None
    level: Optional[LessonLevel] = None
    category: Optional[LessonCategory] = None
    order_index: Optional[int] = None
    duration_minutes: Optional[int] = None
    is_published: Optional[bool] = None


@router.get("/", response_model=List[LessonResponse])
def list_lessons(
    level: Optional[LessonLevel] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Lesson).filter(Lesson.is_published == True)
    if level:
        query = query.filter(Lesson.level == level)
    return query.order_by(Lesson.order_index).all()


@router.get("/all", response_model=List[LessonResponse])
def list_all_lessons(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Lista TODAS las lecciones, publicadas o no. Solo admin."""
    _require_admin(current_user)
    return db.query(Lesson).order_by(Lesson.order_index).all()


@router.get("/{slug}", response_model=LessonDetail)
def get_lesson(
    slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Admin puede ver no publicadas
    query = db.query(Lesson).filter(Lesson.slug == slug)
    if current_user.role != UserRole.admin:
        query = query.filter(Lesson.is_published == True)
    lesson = query.first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lección no encontrada")
    return lesson


@router.put("/{slug}", response_model=LessonDetail)
def update_lesson(
    slug: str,
    data: LessonUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Actualiza el contenido de una lección. Solo admin."""
    _require_admin(current_user)
    lesson = db.query(Lesson).filter(Lesson.slug == slug).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lección no encontrada")
    update_data = data.model_dump(exclude_unset=True)
    for k, v in update_data.items():
        setattr(lesson, k, v)
    db.commit()
    db.refresh(lesson)
    return lesson


@router.post("/upload-image")
def upload_lesson_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """
    Sube una imagen para usarla dentro del contenido de una lección.
    Devuelve {id} que el frontend puede usar como referencia src en un bloque 'image'.
    """
    _require_admin(current_user)
    original_name = file.filename or "imagen"
    ext = original_name.rsplit(".", 1)[-1].lower() if "." in original_name else ""
    if ext not in ALLOWED_IMAGE_EXTS:
        raise HTTPException(status_code=400, detail="Formato no permitido. Usa JPG, JPEG, PNG, GIF o WEBP.")

    new_name = f"{uuid.uuid4().hex}.{ext}"
    full_path = os.path.join(LESSON_IMG_DIR, new_name)

    size = 0
    with open(full_path, "wb") as out:
        while True:
            chunk = file.file.read(1024 * 64)
            if not chunk:
                break
            size += len(chunk)
            if size > MAX_IMAGE_SIZE_MB * 1024 * 1024:
                out.close()
                try: os.remove(full_path)
                except Exception: pass
                raise HTTPException(status_code=400, detail=f"Imagen demasiado grande (máx {MAX_IMAGE_SIZE_MB} MB).")
            out.write(chunk)

    return {
        "id": new_name,                  # identificador para guardar en el JSON de content
        "original_name": original_name,
    }


@router.get("/image/{image_id}")
def serve_lesson_image(image_id: str, current_user: User = Depends(get_current_user)):
    """Sirve una imagen subida para una lección."""
    # Sanitizar: solo nombre de archivo, sin directorios
    safe = os.path.basename(image_id)
    full = os.path.join(LESSON_IMG_DIR, safe)
    if not os.path.exists(full):
        raise HTTPException(status_code=404, detail="Imagen no encontrada")
    return FileResponse(full)
