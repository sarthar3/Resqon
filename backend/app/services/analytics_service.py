from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.app.models.incident import Incident


def incident_summary(db: Session):
    """
    Returns overall analytics summary of incidents
    """
    total = db.query(func.count(Incident.id)).scalar() or 0

    status_data = (
        db.query(Incident.status, func.count(Incident.id))
        .group_by(Incident.status)
        .all()
    )

    severity_data = (
        db.query(Incident.severity, func.count(Incident.id))
        .group_by(Incident.severity)
        .all()
    )

    return {
        "total_incidents": total,
        "status_distribution": dict(status_data),
        "severity_distribution": dict(severity_data),
    }
