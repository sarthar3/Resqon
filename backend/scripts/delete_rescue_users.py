import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app.core.database import SessionLocal
from backend.app.models import User


def delete_rescue_users():
    db = SessionLocal()

    deleted = db.query(User).filter(User.role == "rescue").delete()
    db.commit()
    db.close()

    print(f"Deleted {deleted} rescue users")


if __name__ == "__main__":
    delete_rescue_users()
