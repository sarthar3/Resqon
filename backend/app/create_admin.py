from backend.app.core.database import SessionLocal
from backend.app.models.user import User

db = SessionLocal()

admin = User(
    name="System Admin",
    phone="9999999999",
    password="admin123",
    role="admin"
)

db.add(admin)
db.commit()

print("Admin created")
