from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Update this with your actual SQLite path or another DB URI
SQLALCHEMY_DATABASE_URL = "sqlite:///./edupal.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# ✅ This is the missing part
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
