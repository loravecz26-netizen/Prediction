import math
from typing import Optional


def expected_score(rating_a: float, rating_b: float) -> float:
    return 1 / (1 + 10 ** ((rating_b - rating_a) / 400))


def update_rating(rating: float, actual: float, expected: float, k: float = 32) -> float:
    return rating + k * (actual - expected)


def compute_win_probabilities(ratings: dict[str, float]) -> dict[str, float]:
    """
    Given ELO ratings for N players, compute each player's win probability
    using a simplified Bradley-Terry model.
    """
    if not ratings:
        return {}

    # Convert ELO to linear scale
    linear = {name: 10 ** (r / 400) for name, r in ratings.items()}
    total = sum(linear.values()) or 1
    probabilities = {name: round(v / total * 100, 2) for name, v in linear.items()}
    return probabilities


def run(
    candidates: list[dict],
    initial_rating: float = 1500,
    k_factor: float = 32,
    decay_rate: float = 0.0,
) -> dict:
    """
    candidates: [{ name, rating (optional), recentForm (optional, -1 to 1) }]
    """
    ratings = {}
    for c in candidates:
        base = float(c.get('rating', initial_rating))
        form = float(c.get('recentForm', 0))
        # Apply recency adjustment
        adjusted = base + (form * k_factor * 2)
        ratings[c['name']] = adjusted

    probabilities = compute_win_probabilities(ratings)

    return {
        'method': 'ELO Rating System',
        'ratings': ratings,
        'probabilities': probabilities,
    }
