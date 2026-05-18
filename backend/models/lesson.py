from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from database import Base

class LessonLevel(str, enum.Enum):
    beginner = "beginner"
    intermediate = "intermediate"
    advanced = "advanced"

class LessonCategory(str, enum.Enum):
    assembly = "assembly"
    embouchure = "embouchure"
    breathing = "breathing"
    fingering = "fingering"
    scales = "scales"
    theory = "theory"
    repertoire = "repertoire"
    technique = "technique"
    rhythm = "rhythm"
    tuning = "tuning"

class Lesson(Base):
    __tablename__ = "lessons"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    slug = Column(String(200), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    subtitle = Column(String(300), nullable=True)
    icon = Column(String(10), nullable=True)
    ai_context = Column(Text, nullable=True)
    content = Column(JSON, nullable=True)
    practice = Column(JSON, nullable=True)
    tips = Column(JSON, nullable=True)
    review_questions = Column(JSON, nullable=True)
    level = Column(Enum(LessonLevel), nullable=False)
    category = Column(Enum(LessonCategory), nullable=False)
    order_index = Column(Integer, default=0)
    duration_minutes = Column(Integer, default=15)
    is_published = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    progress = relationship("Progress", back_populates="lesson")
    sheets = relationship("Sheet", back_populates="lesson")
