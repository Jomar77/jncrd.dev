from sqlalchemy import create_engine
from .config import settings
from sqlalchemy.orm import declarative_base, sessionmaker

# Use PostgreSQL URL from environment variable
DATABASE_URL = settings.database_url

engine = create_engine(DATABASE_URL, **settings.engine_args(DATABASE_URL))

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
