from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import uuid
from database import get_db
from models.chat import ChatMessage, MessageRole
from routers.auth import get_current_user
from models.user import User
from services.ai_assistant import ask_assistant

router = APIRouter(prefix="/assistant", tags=["Asistente IA"])


class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    lesson_context: Optional[str] = None  # Contexto de la lección actual


class ChatResponse(BaseModel):
    reply: str
    session_id: str


@router.post("/chat", response_model=ChatResponse)
async def chat(
    data: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session_id = data.session_id or str(uuid.uuid4())

    history_records = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id, ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at.desc())
        .limit(8)
        .all()
    )
    history = [{"role": msg.role.value, "content": msg.content} for msg in reversed(history_records)]

    # Incluir contexto de lección si está disponible
    context = data.lesson_context or ""
    reply = await ask_assistant(data.message, history, current_user.level.value, context)

    db.add(ChatMessage(user_id=current_user.id, role=MessageRole.user, content=data.message, session_id=session_id))
    db.add(ChatMessage(user_id=current_user.id, role=MessageRole.assistant, content=reply, session_id=session_id))
    db.commit()

    return ChatResponse(reply=reply, session_id=session_id)
