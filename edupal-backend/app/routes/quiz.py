# app/routes/quiz.py

from datetime import datetime, timedelta
import random
import json
import os
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.utils.prompt_templates import prompt_templates
from app.ai_engine.prompt_builder import build_prompt
from app.ai_engine.gemma_wrapper import gemma_infer  # or gemma_model
from app.models import User
from app.models import QuizHistory
from app.models import AnswerLog 

FALLBACK_PATH = os.path.join(os.path.dirname(__file__), "../ai_engine/eli5_fallback.json")
with open(FALLBACK_PATH, "r") as f:
    eli5_fallback = json.load(f)

router = APIRouter()

@router.post("/generate_quiz")
def generate_quiz(data: dict, db: Session = Depends(get_db)):
    topic = data.get("topic")
    user_id = data.get("user_id")  # You’ll need to pass this from frontend or token

    if not topic or not user_id:
        raise HTTPException(status_code=400, detail="Missing topic or user ID")

    prompt = prompt_templates["quiz_gen"].format(topic=topic)
    raw_response = gemma_infer(prompt)

    try:
        parsed = json.loads(raw_response)
        quiz = parsed.get("quiz", [])
    except Exception as e:
        raise HTTPException(status_code=500, detail="Invalid response format from LLM")

    # Save to DB for memory tracking
    new_quiz = QuizHistory(user_id=user_id, topic=topic, quiz_json=json.dumps(quiz))
    db.add(new_quiz)
    db.commit()

    return {"quiz": quiz}
@router.post("/submit_answers")
def submit_answers(data: dict, db: Session = Depends(get_db)):
    user_id = data.get("user_id")
    quiz_id = data.get("quiz_id")
    answers = data.get("answers")  # [{question: ..., selected: ...}, ...]

    if not all([user_id, quiz_id, answers]):
        raise HTTPException(status_code=400, detail="Missing data")

    # Fetch user and quiz from DB
    user = db.query(User).filter_by(id=user_id).first()
    quiz = db.query(QuizHistory).filter_by(id=quiz_id, user_id=user_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    quiz_data = json.loads(quiz.quiz_json)
    questions = {q["question"]: q for q in quiz_data}

    results = []
    for ans in answers:
        question_text = ans.get("question")
        selected = ans.get("selected")
        question = questions.get(question_text)
        correct = question["answer"]
        is_correct = int(selected == correct)

        # Log answer
        entry = AnswerLog(
            user_id=user_id,
            quiz_id=quiz_id,
            question=question_text,
            selected_option=selected,
            correct_answer=correct,
            is_correct=is_correct
        )
        db.add(entry)

        # If wrong, generate explanations
        explanation = None
        explanation_eli5 = None
        if not is_correct:
            # Standard explanation
            standard_prompt = f"Explain: {question['topic']}"
            explanation = gemma_infer(standard_prompt)
            # ELI5 explanation
            eli5_prompt = build_prompt(question['topic'], mode="eli5" if user.eli5_mode else "normal")
            try:
                explanation_eli5 = gemma_infer(eli5_prompt)
            except Exception:
                # Fallback to static explanation
                explanation_eli5 = eli5_fallback.get(question['topic'].lower(), "Sorry, I can't explain that right now.")

        results.append({
            "question": question_text,
            "selected": selected,
            "correct_answer": correct,
            "is_correct": is_correct,
            "explanation": explanation,
            "explanation_eli5": explanation_eli5
        })

    db.commit()
    score = sum(r["is_correct"] for r in results)

    return {"score": score, "total": len(results), "results": results}
@router.get("/progress/{user_id}")
def get_progress(user_id: int, db: Session = Depends(get_db)):
    quizzes = db.query(QuizHistory).filter_by(user_id=user_id).all()
    if not quizzes:
        raise HTTPException(status_code=404, detail="No quizzes found for this user.")

    total_quizzes = len(quizzes)
    total_score = 0
    total_possible = 0
    topic_stats = {}
    streak = 0
    last_date = None

    for quiz in quizzes:
        answers = db.query(AnswerLog).filter_by(quiz_id=quiz.id).all()
        correct = sum(a.is_correct for a in answers)
        total = len(answers)

        total_score += correct
        total_possible += total

        # Track last quiz date
        if not last_date or quiz.timestamp > last_date:
            last_date = quiz.timestamp

        # Topic-based stats
        topic = quiz.topic or "General"
        if topic not in topic_stats:
            topic_stats[topic] = {"correct": 0, "total": 0}
        topic_stats[topic]["correct"] += correct
        topic_stats[topic]["total"] += total

    # Compute per-topic accuracy
    topic_summary = {
        topic: round((v["correct"] / v["total"]) * 100, 1)
        for topic, v in topic_stats.items() if v["total"] > 0
    }

    # Compute weak topics (below 70%)
    weak_topics = [t for t, acc in topic_summary.items() if acc < 70]

    # Compute streak (basic version: number of consecutive days with quizzes)
    quiz_dates = sorted(set([q.timestamp.date() for q in quizzes]), reverse=True)
    today = datetime.utcnow().date()
    streak = 0
    for i, d in enumerate(quiz_dates):
        if d == today - timedelta(days=i):
            streak += 1
        else:
            break

    return {
        "total_quizzes": total_quizzes,
        "average_score": round((total_score / total_possible) * 10, 2) if total_possible else 0,
        "last_quiz_date": last_date,
        "topic_summary": topic_summary,
        "weak_topics": weak_topics,
        "streak": streak
    }
@router.post("/quiz/adaptive")
def generate_adaptive_quiz(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter_by(id=user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Get past quiz data
    quizzes = db.query(QuizHistory).filter_by(user_id=user_id).all()
    topic_scores = {}
    total_score = 0
    total_questions = 0

    for quiz in quizzes:
        answers = db.query(AnswerLog).filter_by(quiz_id=quiz.id).all()
        correct = sum(a.is_correct for a in answers)
        total = len(answers)
        if total == 0:
            continue

        topic = quiz.topic or "General"
        if topic not in topic_scores:
            topic_scores[topic] = {"correct": 0, "total": 0}
        topic_scores[topic]["correct"] += correct
        topic_scores[topic]["total"] += total

        total_score += correct
        total_questions += total

    # Calculate average score
    avg_score = (total_score / total_questions) * 100 if total_questions > 0 else 100

    # Identify weak topics
    weak_topics = [t for t, v in topic_scores.items() if (v["correct"] / v["total"]) < 0.7]

    # Choose topics for quiz
    if weak_topics:
        selected_topics = random.sample(weak_topics, min(2, len(weak_topics)))
    else:
        selected_topics = ["Math", "Science", "Language", "Social Science"]  # default

    # Decide difficulty
    if avg_score >= 85:
        difficulty = "hard"
    elif avg_score >= 60:
        difficulty = "medium"
    else:
        difficulty = "easy"

    # Create prompt for Gemma
    topics_string = ", ".join(selected_topics)
    prompt = f"""
You are an educational quiz generator for {topics_string}.
Create a {difficulty}-level quiz for a student based on previous performance.

Output JSON format:
[
  {{
    "question": "...",
    "options": ["A", "B", "C", "D"],
    "answer": "B",
    "topic": "Math"
  }},
  ...
]
Limit to 5 questions.
Use simple language. If possible, vary difficulty slightly by question.
"""

    # Call Gemma LLM
    response = gemma_infer(prompt)  # Replace with your local ONNX inference function

    quiz_data = parse_quiz_json(response)

    # Save quiz and return
    quiz_record = QuizHistory(user_id=user.id, topic=selected_topics[0])
    db.add(quiz_record)
    db.commit()
    db.refresh(quiz_record)

    for item in quiz_data:
        db.add(AnswerLog(
            quiz_id=quiz_record.id,
            question=item["question"],
            correct_answer=item["answer"],
            user_answer=None,
            is_correct=None
        ))
    db.commit()

    return {
        "quiz_id": quiz_record.id,
        "questions": quiz_data
    }
