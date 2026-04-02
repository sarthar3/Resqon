def generate_incident_summary(incident):
    return (
        f"An emergency was reported at {incident.location} "
        f"with severity level {incident.severity}. "
        f"The incident is currently in {incident.status} state."
    )
