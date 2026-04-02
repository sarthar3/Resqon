import sys
import os

# Ensure backend root is in path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app.core.database import SessionLocal
from backend.app.models import User
from backend.app.core.security import hash_password

print("Seed script started")

rescue_users = [
    ("fire_chennai_1", "Fire@123", "Fire", "Chennai", "9000000001"),
    ("fire_chennai_2", "Fire@123", "Fire", "Chennai", "9000000002"),
    ("police_chennai_1", "Police@123", "Police", "Chennai", "9000000003"),
    ("police_chennai_2", "Police@123", "Police", "Chennai", "9000000004"),
    ("ambulance_chennai_1", "Ambulance@123", "Medical", "Chennai", "9000000005"),
    ("ambulance_chennai_2", "Ambulance@123", "Medical", "Chennai", "9000000006"),
]

def seed():
    db = SessionLocal()
    inserted = 0

    for username, password, dept, location, contact in rescue_users:
        exists = db.query(User).filter(User.username == username).first()
        if exists:
            continue

        user = User(
            username=username,
            password=hash_password(password),
            role="rescue",
            department=dept,
            location=location,
            contact=contact
        )
        db.add(user)
        inserted += 1

    db.commit()
    db.close()

    print(f"{inserted} Rescue users seeded successfully")

if __name__ == "__main__":
    seed()
