from fastapi import APIRouter, Body, Depends
from pydantic import BaseModel
from app.ai_engine.gemma_wrapper import gemma_infer  # or your actual LLM
from app.ai_engine.prompt_builder import build_prompt
from app.models import User
from app.database import get_db
from sqlalchemy.orm import Session

router = APIRouter()

# For now, keep conversation memory in memory (later move to DB)
conversation_history = []

class ChatRequest(BaseModel):
    message: str
    user_id: int

@router.post("/tutor_chat")
def tutor_chat(req: ChatRequest, db: Session = Depends(get_db)):
    global conversation_history

    user = db.query(User).filter_by(id=req.user_id).first()
    eli5_mode = user.eli5_mode if user else False

    # Add user message
    conversation_history.append(f"<|user|>: {req.message}<end_of_turn>")

    # Build prompt with ELI5 mode if enabled
    chat_prompt = build_prompt(
        topic=" ".join([msg for msg in conversation_history]),  # or just req.message
        mode="eli5" if eli5_mode else "normal"
    )

    # Get model response
    reply = gemma_infer(chat_prompt)

    # Store assistant reply
    conversation_history.append(f"{reply}<end_of_turn>")

    return {"reply": reply}
