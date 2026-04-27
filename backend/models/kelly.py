def kelly_criterion(win_probability: float, decimal_odds: float) -> dict:
    """
    Kelly Criterion bet sizing.

    Args:
        win_probability: 0.0 to 1.0
        decimal_odds: e.g. 2.50 (European format)

    Returns:
        dict with full_kelly, quarter_kelly (recommended), and capped values
    """
    if win_probability <= 0 or win_probability >= 1:
        return {'fullKelly': 0.0, 'quarterKelly': 0.0, 'recommended': 0.0, 'expectedValue': 0.0}

    b = decimal_odds - 1  # net odds
    p = win_probability
    q = 1 - p

    full_kelly = (b * p - q) / b if b > 0 else 0
    quarter_kelly = full_kelly * 0.25
    recommended = max(0.0, min(quarter_kelly, 0.10))  # cap at 10%

    # Expected value per unit bet
    ev = b * p - q

    return {
        'fullKelly': round(full_kelly, 4),
        'quarterKelly': round(quarter_kelly, 4),
        'recommended': round(recommended, 4),
        'expectedValue': round(ev, 4),
    }


def batch_kelly(candidates: list[dict]) -> list[dict]:
    """
    candidates: [{ name, probability (0-100), decimalOdds }]
    """
    results = []
    for c in candidates:
        prob = c.get('probability', 0) / 100
        odds = c.get('decimalOdds', 2.0)
        k = kelly_criterion(prob, odds)
        results.append({'name': c['name'], **k})
    return results
