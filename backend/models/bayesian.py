import numpy as np
from typing import Optional


def run(
    candidates: list[dict],
    variables: list[dict],
    prior_equal: bool = True,
) -> dict:
    """
    Simplified Bayesian network using variable evidence to update priors.

    candidates: [{ name, evidence: { varName: value (0-1) } }]
    variables: [{ name, weight }]
    prior_equal: start with equal priors if True
    """
    if not candidates or not variables:
        return {'error': 'Insufficient data'}

    n = len(candidates)
    # Initialize priors
    if prior_equal:
        priors = np.ones(n) / n
    else:
        priors = np.array([c.get('prior', 1.0 / n) for c in candidates])
        priors = priors / priors.sum()

    # Likelihood update based on evidence
    likelihoods = np.ones(n)
    for var in variables:
        weight = float(var.get('weight', 1.0 / len(variables)))
        for i, candidate in enumerate(candidates):
            evidence = candidate.get('evidence', {}).get(var['name'], 0.5)
            # Likelihood: how well does the evidence support this candidate?
            likelihoods[i] *= max(float(evidence), 1e-10) ** weight

    # Posterior = prior * likelihood
    posteriors = priors * likelihoods
    posteriors = posteriors / posteriors.sum()  # normalize

    probabilities = {
        candidates[i]['name']: round(float(posteriors[i]) * 100, 2)
        for i in range(n)
    }

    return {
        'method': 'Bayesian Network',
        'probabilities': probabilities,
        'posteriors': posteriors.tolist(),
    }
