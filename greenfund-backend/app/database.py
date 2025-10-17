import os
from sqlmodel import SQLModel, Session, create_engine
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get database URL from environment or use SQLite as fallback
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./dev.db")

# Create SQLAlchemy engine
if DATABASE_URL.startswith("sqlite"):
    # For SQLite, we need to set check_same_thread to False
    engine = create_engine(
        DATABASE_URL, connect_args={"check_same_thread": False}, echo=False
    )
else:
    # For PostgreSQL or other databases
    engine = create_engine(DATABASE_URL, echo=False)


def create_db_and_tables():
    """Create database tables from SQLModel models"""
    SQLModel.metadata.create_all(engine)


def get_session():
    """Get a database session"""
    with Session(engine) as session:
        yield session

def get_engine():
    """Return the SQLAlchemy engine"""
    return engine


# Lightweight async-compatible shim providing fetch_one/fetch_all used by some services.
class _DatabaseShim:
    def __init__(self, engine):
        self._engine = engine

    async def fetch_all(self, query: str, values: dict = None):
        """Execute a SQL query and return list of dict rows."""
        # Run synchronously against engine
        from sqlalchemy import text
        with self._engine.connect() as conn:
            result = conn.execute(text(query), values or {})
            rows = [dict(r) for r in result.mappings().all()]
        return rows

    async def fetch_one(self, query: str, values: dict = None):
        """Execute a SQL query and return a single row dict or None."""
        from sqlalchemy import text
        with self._engine.connect() as conn:
            result = conn.execute(text(query), values or {})
            row = result.mappings().first()
        return dict(row) if row else None


# Expose shim instance for backward compatibility
database = _DatabaseShim(engine)