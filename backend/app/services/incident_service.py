from backend.app.models.user import User

def auto_assign_rescuer(db, incident):
    rescuer = (
        db.query(User)
        .filter(User.role == "rescue")
        .first()
    )

    if rescuer:
        incident.assigned_to = rescuer.id
        incident.status = "assigned"
        db.commit()
