# app/models.py

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class QuizHistory(Base):
    __tablename__ = "quiz_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    topic = Column(String)
    quiz_json = Column(Text)  # Stores the whole quiz as JSON
    timestamp = Column(DateTime, default=datetime.utcnow)
    eli5_mode = Column(Boolean, default=False)

    user = relationship("User", back_populates="quizzes")

# Also update User model if needed:
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True)
    email = Column(String, unique=True)
    password = Column(String)

    quizzes = relationship("QuizHistory", back_populates="user")
    answers = relationship("AnswerLog", back_populates="user")
class AnswerLog(Base):
    __tablename__ = "answer_log"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    quiz_id = Column(Integer, ForeignKey("quiz_history.id"))
    question = Column(Text)
    selected_option = Column(String)
    correct_answer = Column(String)
    is_correct = Column(Integer)  # 1 = correct, 0 = wrong
    timestamp = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="answers")
    quiz = relationship("QuizHistory", back_populates="answers")
    answers = relationship("AnswerLog", back_populates="quiz")
