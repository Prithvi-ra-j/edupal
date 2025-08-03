from pydantic_settings import BaseSettings
import os

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./data/memory_store.sqlite"
    SECRET_KEY: str = "changeme"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    MODEL_PATH: str = os.getenv("MODEL_PATH")

    class Config:
        env_file = ".env"

settings = Settings()
