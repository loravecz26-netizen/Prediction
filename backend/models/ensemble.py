from typing import Optional


def run(
    model_results: list[dict],
    model_weights: Optional[list[float]] = None,
) -> dict:
    """
    Weighted ensemble of multiple model probability outputs.

    model_results: [{ method, probabilities: { name: probability } }]
    model_weights: list of weights for each model (defaults to equal)
    """
    if not model_results:
        return {'error': 'No model results provided'}

    n_models = len(model_results)
    if not model_weights or len(model_weights) != n_models:
        model_weights = [1.0 / n_models] * n_models

    # Normalize weights
    total_w = sum(model_weights)
    model_weights = [w / total_w for w in model_weights]

    # Collect all candidate names
    all_candidates: set[str] = set()
    for result in model_results:
        all_candidates.update(result.get('probabilities', {}).keys())

    # Weighted average
    ensemble_probs: dict[str, float] = {}
    for candidate in all_candidates:
        weighted_sum = 0.0
        for result, weight in zip(model_results, model_weights):
            prob = result.get('probabilities', {}).get(candidate, 0.0)
            weighted_sum += prob * weight
        ensemble_probs[candidate] = weighted_sum

    # Normalize to sum to 100
    total = sum(ensemble_probs.values()) or 1
    ensemble_probs = {k: round(v / total * 100, 2) for k, v in ensemble_probs.items()}

    return {
        'method': 'Weighted Ensemble',
        'probabilities': ensemble_probs,
        'componentModels': [r.get('method', 'Unknown') for r in model_results],
        'modelWeights': model_weights,
    }
