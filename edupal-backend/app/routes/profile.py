from fastapi import APIRouter

router = APIRouter()

@router.get("/profile")
def get_user_profile():
    return {
        "username": "test_user",
        "age_group": "10-12",
        "language": "English",
        "tone": "friendly"
    }
