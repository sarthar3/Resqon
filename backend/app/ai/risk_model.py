import numpy as np

# -------------------------------
# AI Risk Prediction Model
# -------------------------------

def predict_risk(lat, lng, battery):

    """
    Risk score based on:
    - location cluster
    - battery level
    - simulated incident density
    """

    # simulated density feature
    density_factor = abs(np.sin(lat * lng)) * 10

    battery_factor = (100 - battery) / 100

    risk_score = density_factor + battery_factor * 5

    return round(risk_score, 2)


# -------------------------------
# AI Priority Classification
# -------------------------------

def calculate_priority(risk_score, battery):

    score = risk_score

    if battery < 20:
        score += 2

    if score > 8:
        return "CRITICAL"

    if score > 5:
        return "HIGH"

    if score > 3:
        return "MEDIUM"

    return "LOW"