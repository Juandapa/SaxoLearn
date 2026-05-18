import os
import uuid
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from database import get_db
from models.sheet import Sheet, SheetDifficulty
from models.user import UserRole
from routers.auth import get_current_user
from models.user import User

router = APIRouter(prefix="/sheets", tags=["Partituras"])

# Carpeta donde se guardan los archivos subidos (PDFs e imágenes)
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads", "sheets")
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {
    "pdf": "pdf",
    "jpg": "image", "jpeg": "image", "png": "image", "gif": "image", "webp": "image",
}
MAX_FILE_SIZE_MB = 15


class SheetCreate(BaseModel):
    title: str
    composer: Optional[str] = None
    year: Optional[int] = None
    genre: Optional[str] = None
    key_written: Optional[str] = None
    duration: Optional[str] = None
    description: Optional[str] = None
    tips: Optional[str] = None
    chords: Optional[str] = None
    difficulty: SheetDifficulty = SheetDifficulty.beginner
    color: Optional[str] = "#c8922a"


class SheetResponse(BaseModel):
    id: int
    title: str
    composer: Optional[str]
    year: Optional[int]
    genre: Optional[str]
    key_written: Optional[str]
    duration: Optional[str]
    description: Optional[str]
    tips: Optional[str]
    chords: Optional[str]
    difficulty: SheetDifficulty
    color: Optional[str]
    is_published: bool
    file_path: Optional[str] = None
    file_type: Optional[str] = None
    file_original_name: Optional[str] = None
    model_config = {"from_attributes": True}


def _require_admin(user: User):
    if user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Solo administradores pueden hacer esto.")


def _save_uploaded_file(upload: UploadFile) -> dict:
    """Guarda archivo y devuelve {file_path, file_type, file_original_name}."""
    original_name = upload.filename or "archivo"
    ext = original_name.rsplit(".", 1)[-1].lower() if "." in original_name else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Formato no permitido. Usa PDF, JPG, JPEG, PNG, GIF o WEBP.",
        )

    # Generar nombre único para no colisionar
    new_name = f"{uuid.uuid4().hex}.{ext}"
    full_path = os.path.join(UPLOAD_DIR, new_name)

    # Guardar verificando tamaño
    size = 0
    with open(full_path, "wb") as out:
        while True:
            chunk = upload.file.read(1024 * 64)
            if not chunk:
                break
            size += len(chunk)
            if size > MAX_FILE_SIZE_MB * 1024 * 1024:
                out.close()
                try:
                    os.remove(full_path)
                except Exception:
                    pass
                raise HTTPException(status_code=400, detail=f"Archivo demasiado grande (máx {MAX_FILE_SIZE_MB} MB).")
            out.write(chunk)

    return {
        "file_path": new_name,
        "file_type": ALLOWED_EXTENSIONS[ext],
        "file_original_name": original_name,
    }


@router.get("/", response_model=List[SheetResponse])
def list_sheets(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Sheet).filter(Sheet.is_published == True).order_by(Sheet.id).all()


@router.get("/all", response_model=List[SheetResponse])
def list_all_sheets(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    _require_admin(current_user)
    return db.query(Sheet).order_by(Sheet.id).all()


@router.post("/", response_model=SheetResponse)
def create_sheet(data: SheetCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Crear partitura sin archivo (solo metadata). Útil para llamadas JSON."""
    _require_admin(current_user)
    sheet = Sheet(**data.model_dump())
    db.add(sheet)
    db.commit()
    db.refresh(sheet)
    return sheet


@router.post("/upload", response_model=SheetResponse)
def create_sheet_with_file(
    title: str = Form(...),
    composer: Optional[str] = Form(None),
    year: Optional[int] = Form(None),
    genre: Optional[str] = Form(None),
    key_written: Optional[str] = Form(None),
    duration: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    tips: Optional[str] = Form(None),
    chords: Optional[str] = Form(None),
    difficulty: SheetDifficulty = Form(SheetDifficulty.beginner),
    color: Optional[str] = Form("#c8922a"),
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Crear partitura adjuntando un archivo PDF o imagen."""
    _require_admin(current_user)

    file_info = _save_uploaded_file(file) if file else {}

    sheet = Sheet(
        title=title,
        composer=composer,
        year=year,
        genre=genre,
        key_written=key_written,
        duration=duration,
        description=description,
        tips=tips,
        chords=chords,
        difficulty=difficulty,
        color=color,
        **file_info,
    )
    db.add(sheet)
    db.commit()
    db.refresh(sheet)
    return sheet


@router.put("/{sheet_id}", response_model=SheetResponse)
def update_sheet(sheet_id: int, data: SheetCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    _require_admin(current_user)
    sheet = db.query(Sheet).filter(Sheet.id == sheet_id).first()
    if not sheet:
        raise HTTPException(status_code=404, detail="Partitura no encontrada")
    for k, v in data.model_dump().items():
        setattr(sheet, k, v)
    db.commit()
    db.refresh(sheet)
    return sheet


@router.put("/{sheet_id}/upload", response_model=SheetResponse)
def update_sheet_with_file(
    sheet_id: int,
    title: str = Form(...),
    composer: Optional[str] = Form(None),
    year: Optional[int] = Form(None),
    genre: Optional[str] = Form(None),
    key_written: Optional[str] = Form(None),
    duration: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    tips: Optional[str] = Form(None),
    chords: Optional[str] = Form(None),
    difficulty: SheetDifficulty = Form(SheetDifficulty.beginner),
    color: Optional[str] = Form("#c8922a"),
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _require_admin(current_user)
    sheet = db.query(Sheet).filter(Sheet.id == sheet_id).first()
    if not sheet:
        raise HTTPException(status_code=404, detail="Partitura no encontrada")

    sheet.title = title
    sheet.composer = composer
    sheet.year = year
    sheet.genre = genre
    sheet.key_written = key_written
    sheet.duration = duration
    sheet.description = description
    sheet.tips = tips
    sheet.chords = chords
    sheet.difficulty = difficulty
    sheet.color = color

    if file:
        # Borrar archivo viejo si existía
        if sheet.file_path:
            old = os.path.join(UPLOAD_DIR, sheet.file_path)
            if os.path.exists(old):
                try: os.remove(old)
                except Exception: pass
        info = _save_uploaded_file(file)
        sheet.file_path = info["file_path"]
        sheet.file_type = info["file_type"]
        sheet.file_original_name = info["file_original_name"]

    db.commit()
    db.refresh(sheet)
    return sheet


@router.delete("/{sheet_id}")
def delete_sheet(sheet_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    _require_admin(current_user)
    sheet = db.query(Sheet).filter(Sheet.id == sheet_id).first()
    if not sheet:
        raise HTTPException(status_code=404, detail="Partitura no encontrada")
    if sheet.file_path:
        full = os.path.join(UPLOAD_DIR, sheet.file_path)
        if os.path.exists(full):
            try: os.remove(full)
            except Exception: pass
    db.delete(sheet)
    db.commit()
    return {"ok": True}


@router.patch("/{sheet_id}/toggle")
def toggle_publish(sheet_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    _require_admin(current_user)
    sheet = db.query(Sheet).filter(Sheet.id == sheet_id).first()
    if not sheet:
        raise HTTPException(status_code=404, detail="Partitura no encontrada")
    sheet.is_published = not sheet.is_published
    db.commit()
    return {"is_published": sheet.is_published}


@router.get("/{sheet_id}/file")
def serve_sheet_file(sheet_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Sirve el archivo (PDF o imagen) de una partitura. Cualquier usuario autenticado puede verlo."""
    sheet = db.query(Sheet).filter(Sheet.id == sheet_id).first()
    if not sheet or not sheet.file_path:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    full = os.path.join(UPLOAD_DIR, sheet.file_path)
    if not os.path.exists(full):
        raise HTTPException(status_code=404, detail="Archivo no encontrado en disco")
    media_type = "application/pdf" if sheet.file_type == "pdf" else None
    return FileResponse(full, media_type=media_type, filename=sheet.file_original_name or sheet.file_path)
