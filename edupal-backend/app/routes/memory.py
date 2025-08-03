from fastapi import APIRouter, Depends
from app.memory_engine.memory_db import MemoryDB
from app.auth.schemas import QAPair

router = APIRouter()

@router.post("/memory/save")
def save_memory(record: QAPair, user_id: int):
    MemoryDB.save_qna(user_id, record.question, record.answer)
    return {"status": "saved"}
