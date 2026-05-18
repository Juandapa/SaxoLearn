from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from database import get_db
from models.progress import Progress, ProgressStatus
from models.lesson import Lesson
from routers.auth import get_current_user
from models.user import User

router = APIRouter(prefix="/progress", tags=["Progreso"])


class ProgressUpdate(BaseModel):
    lesson_id: int
    status: ProgressStatus
    score: Optional[float] = None
    time_spent_minutes: Optional[float] = None


class ProgressResponse(BaseModel):
    id: int
    lesson_id: int
    status: ProgressStatus
    score: Optional[float]
    attempts: int
    time_spent_minutes: float
    completed_at: Optional[datetime]
    last_accessed: datetime
    model_config = {"from_attributes": True}


class ProgressSummary(BaseModel):
    total_lessons: int
    completed: int
    in_progress: int
    completion_percentage: float
    total_time_minutes: float


@router.get("/", response_model=List[ProgressResponse])
def get_my_progress(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Progress).filter(Progress.user_id == current_user.id).all()


@router.get("/summary", response_model=ProgressSummary)
def get_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    all_progress = db.query(Progress).filter(Progress.user_id == current_user.id).all()
    total = db.query(Lesson).filter(Lesson.is_published == True).count()
    completed = sum(1 for p in all_progress if p.status == ProgressStatus.completed)
    in_progress = sum(1 for p in all_progress if p.status == ProgressStatus.in_progress)
    total_time = sum((p.time_spent_minutes or 0) for p in all_progress)
    return ProgressSummary(
        total_lessons=total,
        completed=completed,
        in_progress=in_progress,
        completion_percentage=round((completed / total * 100) if total else 0, 1),
        total_time_minutes=total_time,
    )


@router.post("/update", response_model=ProgressResponse)
def update_progress(
    data: ProgressUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    lesson = db.query(Lesson).filter(Lesson.id == data.lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lección no encontrada")

    progress = (
        db.query(Progress)
        .filter(Progress.user_id == current_user.id, Progress.lesson_id == data.lesson_id)
        .first()
    )
    if not progress:
        progress = Progress(
            user_id=current_user.id,
            lesson_id=data.lesson_id,
            status=ProgressStatus.not_started,
            attempts=0,
            time_spent_minutes=0.0,
        )
        db.add(progress)

    if progress.attempts is None:
        progress.attempts = 0
    if progress.time_spent_minutes is None:
        progress.time_spent_minutes = 0.0

    progress.status = data.status
    progress.attempts += 1
    if data.score is not None:
        progress.score = data.score
    if data.time_spent_minutes is not None:
        progress.time_spent_minutes += data.time_spent_minutes
    if data.status == ProgressStatus.completed and not progress.completed_at:
        progress.completed_at = datetime.utcnow()

    progress.last_accessed = datetime.utcnow()

    db.commit()
    db.refresh(progress)
    return progress
