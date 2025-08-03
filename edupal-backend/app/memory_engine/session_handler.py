from app.memory_engine.memory_db import MemoryDB

def get_memory_context(user_id:int) -> str:
    return MemoryDB.get_memory(user_id)
