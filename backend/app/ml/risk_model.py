import numpy as np
from sklearn.cluster import KMeans


def predict_risk_zones(data):

    if not data:
        return []

    coords = np.array([
        [d.latitude, d.longitude] for d in data
    ])

    kmeans = KMeans(n_clusters=3)

    kmeans.fit(coords)

    centers = kmeans.cluster_centers_

    return centers.tolist()