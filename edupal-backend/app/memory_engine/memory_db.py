import sqlite3
import json
from datetime import datetime

class MemoryDB:
    DB_PATH = "data/memory_store.sqlite"

    @staticmethod
    def save_qna(user_id, question, answer):
        conn = sqlite3.connect(MemoryDB.DB_PATH)
        cur = conn.cursor()
        cur.execute("INSERT INTO session_memory(user_id, question, answer, timestamp) VALUES (?, ?, ?, ?)",
                    (user_id, question, answer, datetime.utcnow()))
        conn.commit()
        conn.close()

    @staticmethod
    def get_memory(user_id):
        conn = sqlite3.connect(MemoryDB.DB_PATH)
        cur = conn.cursor()
        cur.execute("SELECT question, answer FROM session_memory WHERE user_id=? ORDER BY timestamp DESC LIMIT 5", (user_id,))
        rows = cur.fetchall()
        conn.close()
        return "\n".join([f"Q: {q} A: {a}" for q, a in rows])
