from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, JSON, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Recording(Base):
    __tablename__ = "recordings"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=True)
    filename = Column(String(255), nullable=True)
    duration_seconds = Column(Float, nullable=True)
    detected_note = Column(String(20), nullable=True)
    detected_frequency = Column(Float, nullable=True)
    tuning_cents = Column(Float, nullable=True)
    detected_tempo = Column(Float, nullable=True)
    analysis_result = Column(JSON, nullable=True)
    feedback = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    user = relationship("User", back_populates="recordings")
