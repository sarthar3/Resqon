"""
Explainable risk scoring for SOS incidents.
Returns a risk score in [0, 1] and label LOW/MEDIUM/HIGH
"""

def risk_score(incident):
    score = 0.0

    # Priority weight
    if incident.priority.lower() == "high":
        score += 0.5
    elif incident.priority.lower() == "medium":
        score += 0.3
    else:
        score += 0.1

    # Status weight
    if incident.status.lower() == "pending":
        score += 0.2
    elif incident.status.lower() == "in_progress":
        score += 0.1

    # Department context
    if incident.department in ["Fire Department", "Police"]:
        score += 0.1

    score = min(score, 1.0)

    if score >= 0.7:
        label = "HIGH"
    elif score >= 0.4:
        label = "MEDIUM"
    else:
        label = "LOW"

    return {"score": round(score, 2), "label": label}
