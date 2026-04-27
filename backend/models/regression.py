import numpy as np
from typing import Optional

try:
    from sklearn.linear_model import LogisticRegression
    from sklearn.preprocessing import StandardScaler
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False


def run_logistic(
    candidates: list[dict],
    features: list[str],
    weights: Optional[list[float]] = None,
) -> dict:
    """
    Simplified logistic regression using feature scores.
    candidates: [{ name, features: { featureName: value } }]
    features: list of feature names to include
    """
    if not candidates or not features:
        return {'error': 'Insufficient data'}

    # Build feature matrix
    X = []
    names = []
    for c in candidates:
        row = [float(c.get('features', {}).get(f, 0.5)) for f in features]
        X.append(row)
        names.append(c['name'])

    X = np.array(X)

    # Normalize
    if X.shape[0] > 1:
        X = (X - X.mean(axis=0)) / (X.std(axis=0) + 1e-8)

    # Apply weights if provided
    if weights and len(weights) == len(features):
        X = X * np.array(weights)

    # Score = sum of weighted features (simplified logistic transformation)
    scores = X.sum(axis=1)
    exp_scores = np.exp(scores - scores.max())
    probs = exp_scores / exp_scores.sum()

    probabilities = {names[i]: round(float(probs[i]) * 100, 2) for i in range(len(names))}

    return {
        'method': 'Logistic Regression',
        'probabilities': probabilities,
        'scores': {names[i]: float(scores[i]) for i in range(len(names))},
    }
