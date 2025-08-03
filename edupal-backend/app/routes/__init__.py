from fastapi import APIRouter
from . import users, tutor, memory, quizzes, image_solver, profile

router = APIRouter()
router.include_router(users.router)
router.include_router(tutor.router)
router.include_router(memory.router)
router.include_router(quizzes.router)
router.include_router(image_solver.router)
router.include_router(profile.router)
