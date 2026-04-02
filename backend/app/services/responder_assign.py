from app.utils.distance import calculate_distance

def assign_nearest_responder(sos, responders):

    nearest = None
    min_distance = 99999

    for r in responders:

        d = calculate_distance(
            sos.latitude,
            sos.longitude,
            r.latitude,
            r.longitude
        )

        if d < min_distance:
            min_distance = d
            nearest = r

    return nearest