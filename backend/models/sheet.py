from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from database import Base

class SheetDifficulty(str, enum.Enum):
    beginner = "beginner"
    intermediate = "intermediate"
    advanced = "advanced"

class Sheet(Base):
    __tablename__ = "sheets"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    composer = Column(String(200), nullable=True)
    year = Column(Integer, nullable=True)
    genre = Column(String(50), nullable=True)
    key_written = Column(String(50), nullable=True)
    duration = Column(String(20), nullable=True)
    description = Column(Text, nullable=True)
    tips = Column(Text, nullable=True)
    chords = Column(Text, nullable=True)
    difficulty = Column(Enum(SheetDifficulty), default=SheetDifficulty.beginner)
    color = Column(String(20), nullable=True, default="#c8922a")
    is_published = Column(Boolean, default=True)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=True)
    # Nuevos campos para archivos
    file_path = Column(String(500), nullable=True)      # ruta relativa del archivo en disco
    file_type = Column(String(20), nullable=True)       # 'pdf' | 'image'
    file_original_name = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    lesson = relationship("Lesson", back_populates="sheets")
