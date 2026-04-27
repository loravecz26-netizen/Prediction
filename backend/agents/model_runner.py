import numpy as np
from models import monte_carlo, bayesian, elo, regression, ensemble, kelly


MODEL_DISPATCH = {
    'Monte Carlo Simulation': 'monte_carlo',
    'Bayesian Network': 'bayesian',
    'ELO Rating System': 'elo',
    'Logistic Regression': 'regression',
    'Weighted Ensemble': 'ensemble',
    'Random Forest': 'regression',  # fallback
    'Time Series (ARIMA)': 'ensemble',  # fallback
}


class ModelRunner:
    def __init__(self, architecture: dict, data_findings: dict, user_inputs: dict):
        self.architecture = architecture
        self.data_findings = data_findings or {}
        self.user_inputs = user_inputs or {}
        self.variables = architecture.get('variables', [])
        self.primary_model = architecture.get('primaryModel', 'Weighted Ensemble')

    def _build_candidates(self) -> list[dict]:
        """Build candidate list from architecture variables and collected data."""
        auto_data = self.data_findings.get('autoFoundData', {})

        # Try to extract candidate names from architecture or data
        candidates_raw = self.architecture.get('candidates', [])

        if not candidates_raw:
            # Derive from key factors or prediction output context
            key_factors = self.architecture.get('keyFactors', [])
            candidates_raw = [{'name': f} for f in key_factors[:5]] if key_factors else [
                {'name': 'Candidate A'}, {'name': 'Candidate B'}
            ]

        candidates = []
        for c in candidates_raw:
            name = c.get('name', str(c))
            variable_scores = {}
            evidence = {}
            for var in self.variables:
                # Get value from auto-found data, user inputs, or candidate-specific data
                val = (
                    self.user_inputs.get(var['name']) or
                    auto_data.get(var['name'], {}).get('value') or
                    c.get('variableScores', {}).get(var['name']) or
                    0.5
                )
                try:
                    normalized = max(0.0, min(1.0, float(str(val).replace('%', '')) / 100
                                              if '%' in str(val) else float(val)))
                except (ValueError, TypeError):
                    normalized = 0.5

                variable_scores[var['name']] = normalized
                evidence[var['name']] = normalized

            candidates.append({
                'name': name,
                'variableScores': variable_scores,
                'evidence': evidence,
                'rating': c.get('rating', 1500),
                'recentForm': c.get('recentForm', 0),
            })

        return candidates

    def _build_variables_for_model(self) -> list[dict]:
        """Enrich variable definitions with mean/std for Monte Carlo."""
        auto_data = self.data_findings.get('autoFoundData', {})
        result = []
        for var in self.variables:
            found = auto_data.get(var['name'], {})
            raw_val = self.user_inputs.get(var['name']) or found.get('value', 0.5)
            try:
                mean = max(0.0, min(1.0, float(str(raw_val).replace('%', '')) / 100
                                    if '%' in str(raw_val) else float(raw_val)))
            except (ValueError, TypeError):
                mean = 0.5

            confidence = found.get('confidence', 'medium')
            std_map = {'high': 0.05, 'medium': 0.10, 'low': 0.20}
            std = std_map.get(confidence, 0.10)

            result.append({
                'name': var['name'],
                'weight': float(var.get('weight', 1.0 / len(self.variables))),
                'mean': mean,
                'std': std,
            })
        return result

    def execute(self) -> dict:
        candidates = self._build_candidates()
        variables = self._build_variables_for_model()

        model_key = MODEL_DISPATCH.get(self.primary_model, 'ensemble')
        results = []

        # Run primary model
        if model_key == 'monte_carlo':
            primary_result = monte_carlo.run(variables, candidates)
            results.append(primary_result)
        elif model_key == 'bayesian':
            primary_result = bayesian.run(candidates, variables)
            results.append(primary_result)
        elif model_key == 'elo':
            primary_result = elo.run(candidates)
            results.append(primary_result)
        elif model_key == 'regression':
            features = [v['name'] for v in variables]
            weights = [v['weight'] for v in variables]
            primary_result = regression.run_logistic(
                [{'name': c['name'], 'features': c['variableScores']} for c in candidates],
                features, weights
            )
            results.append(primary_result)
        else:
            # Default: run Monte Carlo + Bayesian and ensemble
            mc = monte_carlo.run(variables, candidates)
            bay = bayesian.run(candidates, variables)
            results = [mc, bay]
            primary_result = ensemble.run(results, [0.6, 0.4])
            results.append(primary_result)

        # If we have just one result, use it directly
        final_probs = primary_result.get('probabilities', {})

        # Kelly analysis for top candidates
        sorted_candidates = sorted(final_probs.items(), key=lambda x: x[1], reverse=True)
        kelly_results = []
        for name, prob in sorted_candidates[:3]:
            # Estimate market odds as 1/probability with typical vig
            implied_prob = prob / 100
            decimal_odds = 1 / implied_prob * 0.9 if implied_prob > 0 else 2.0
            k = kelly.kelly_criterion(implied_prob, decimal_odds)
            kelly_results.append({'name': name, 'probability': prob, **k})

        winner = sorted_candidates[0][0] if sorted_candidates else 'Unknown'
        winner_prob = sorted_candidates[0][1] if sorted_candidates else 0

        return {
            'primaryModel': primary_result.get('method', self.primary_model),
            'probabilities': final_probs,
            'winner': winner,
            'winnerProbability': winner_prob,
            'kellyAnalysis': kelly_results,
            'sampleSize': primary_result.get('n', 100000),
            'allModelResults': [r.get('method') for r in results],
        }
