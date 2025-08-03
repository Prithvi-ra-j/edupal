from fastapi import FastAPI, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.routes import users, tutor, memory, quizzes, image_solver, profile
from app.auth.auth_router import router as auth_router
from app.models import Base, User
from app.database import engine, get_db
from app.ai_engine.quiz_generator import generate_quiz
from app.ai_engine.prompt_builder import build_prompt
from app.ai_engine.gemma_wrapper import gemma_infer # or your actual LLM function
from sqlalchemy.orm import Session

app = FastAPI(title="EduPal AI Tutor")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Later restrict this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(tutor.router)
app.include_router(memory.router)
app.include_router(quizzes.router)
app.include_router(image_solver.router)
app.include_router(profile.router)
Base.metadata.create_all(bind=engine)
app.include_router(auth_router, prefix="/api/auth")

@app.get("/")
async def root():
    return {"message": "Welcome to EduPal!"}

@app.post("/generate_quiz")
async def generate_quiz(request: Request, db: Session = Depends(get_db)):
    data = await request.json()
    topic = data.get("topic", "")
    user_id = data.get("user_id")
    user = db.query(User).filter_by(id=user_id).first()
    eli5_mode = user.eli5_mode if user else False

    mode = "eli5" if eli5_mode else "normal"
    prompt = build_prompt(topic, mode)
    response = gemma_infer(prompt)  # or gemma_model(prompt)
    return {"quiz": response}
