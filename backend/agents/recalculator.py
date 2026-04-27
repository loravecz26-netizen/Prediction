from models import kelly


def recalc_with_sliders(original: dict, slider_values: dict) -> dict:
    """
    Lightweight recalculation when slider values change.
    Adjusts probabilities proportionally based on impact of changed variables.
    """
    candidates = original.get('candidates', [])
    slider_vars = original.get('sliderVariables', [])

    if not candidates or not slider_vars:
        return original

    # Build adjustment factors from slider changes
    adjustments: dict[str, float] = {}  # candidate name -> multiplier

    for slider in slider_vars:
        name = slider['name']
        if name not in slider_values:
            continue
        new_val = slider_values[name]
        old_val = slider.get('currentValue', new_val)
        impact = slider.get('impact', 'low')

        if old_val == 0:
            continue

        impact_weight = {'high': 0.3, 'medium': 0.15, 'low': 0.05}.get(impact, 0.1)
        delta = (new_val - old_val) / max(abs(old_val), 1)
        effect = 1 + delta * impact_weight

        # Apply to top candidate (simplified: first candidate benefits most from positive changes)
        for i, candidate in enumerate(candidates):
            decay = 1.0 - i * 0.3  # leader benefits most
            adjustments[candidate['name']] = adjustments.get(candidate['name'], 1.0) * (
                1 + (effect - 1) * max(0, decay)
            )

    # Apply adjustments to probabilities
    updated_candidates = []
    raw_probs = {}
    for c in candidates:
        adj = adjustments.get(c['name'], 1.0)
        new_prob = max(0.1, c.get('probability', 0) * adj)
        raw_probs[c['name']] = new_prob

    # Renormalize to 100
    total = sum(raw_probs.values()) or 1
    for c in candidates:
        normalized_prob = round(raw_probs[c['name']] / total * 100, 1)
        # Recalculate odds
        implied = normalized_prob / 100
        decimal_odds = 1 / implied * 0.91 if implied > 0 else 2.0
        american = f'+{int((decimal_odds - 1) * 100)}' if decimal_odds >= 2 else str(int(-100 / (decimal_odds - 1)))

        updated_candidates.append({
            **c,
            'probability': normalized_prob,
            'odds': american,
        })

    # Recalculate Kelly for top candidate
    top = sorted(updated_candidates, key=lambda x: x['probability'], reverse=True)
    best = top[0] if top else {}
    best_prob = best.get('probability', 0) / 100
    best_odds = 1 / best_prob * 0.91 if best_prob > 0 else 2.0
    kelly_result = kelly.kelly_criterion(best_prob, best_odds)

    # Update slider values
    updated_sliders = []
    for s in slider_vars:
        updated_sliders.append({
            **s,
            'currentValue': slider_values.get(s['name'], s.get('currentValue')),
        })

    return {
        **original,
        'candidates': updated_candidates,
        'sliderVariables': updated_sliders,
        'bettingAnalysis': {
            **(original.get('bettingAnalysis') or {}),
            'kellyFraction': kelly_result['recommended'],
            'expectedValue': kelly_result['expectedValue'],
        },
        'prediction': {
            **(original.get('prediction') or {}),
            'primary': top[0]['name'] if top else original.get('prediction', {}).get('primary', ''),
        },
    }
