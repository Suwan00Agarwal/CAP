from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Assuming we'll use Postgres eventually, using SQLite for initial dev/mocking
SQLALCHEMY_DATABASE_URL = "sqlite:///./traffic_db.sqlite"
# SQLALCHEMY_DATABASE_URL = "postgresql://admin:password@localhost:5432/traffic_db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
