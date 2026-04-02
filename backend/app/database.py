from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.pool import StaticPool

import os

# Use SQLite for local development
DATABASE_URL = "sqlite:///./resqon.db"

# For production, uncomment and use:
# DATABASE_URL = os.getenv('DATABASE_URL', "sqlite:///./resqon.db")

# SQLite needs special connect args. For an in-memory sqlite DB we also
# use StaticPool so the same connection (and schema) is shared across
# sessions (useful in tests). For other databases (Postgres/etc.) we
# create the engine without sqlite-specific connect args.
is_sqlite = DATABASE_URL.startswith("sqlite")
if is_sqlite and ":memory:" in DATABASE_URL:
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
elif is_sqlite:
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
