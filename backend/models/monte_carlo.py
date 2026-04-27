import numpy as np
from collections import defaultdict
from typing import Any


def run(variables: list[dict], candidates: list[dict], n: int = 100_000) -> dict:
    """
    Monte Carlo simulation across candidates with weighted variable sampling.

    variables: [{ name, weight, mean, std }]
    candidates: [{ name, variableScores: { varName: score } }]
    """
    if not candidates:
        return {'error': 'No candidates provided'}

    rng = np.random.default_rng()
    win_counts = defaultdict(int)

    var_weights = np.array([v.get('weight', 1.0 / len(variables)) for v in variables])
    var_means = np.array([float(v.get('mean', 0.5)) for v in variables])
    var_stds = np.array([float(v.get('std', 0.1)) for v in variables])

    # Pre-sample all iterations at once for efficiency
    samples = rng.normal(var_means, var_stds, size=(n, len(variables)))
    # Clip to [0, 1]
    samples = np.clip(samples, 0, 1)

    # Compute weighted score for each candidate per iteration
    candidate_scores = []
    for c in candidates:
        var_scores_raw = c.get('variableScores', {})
        score_vec = np.array([
            float(var_scores_raw.get(v['name'], 0.5))
            for v in variables
        ])
        # Shape: (n,)
        scores = (samples * score_vec) @ var_weights
        candidate_scores.append(scores)

    candidate_scores = np.array(candidate_scores)  # shape: (n_candidates, n)

    # Winner per iteration
    winners = np.argmax(candidate_scores, axis=0)
    for w in winners:
        win_counts[candidates[w]['name']] += 1

    total = sum(win_counts.values()) or 1
    probabilities = {c['name']: round(win_counts[c['name']] / total * 100, 2) for c in candidates}

    # Compute mean scores per candidate
    mean_scores = {c['name']: float(np.mean(candidate_scores[i])) for i, c in enumerate(candidates)}

    return {
        'method': 'Monte Carlo Simulation',
        'n': n,
        'probabilities': probabilities,
        'meanScores': mean_scores,
    }
