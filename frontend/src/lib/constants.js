export const STAGES = {
  INPUT: 'input',
  ARCHITECTURE: 'architecture',
  DATA: 'data',
  USER_INPUT: 'user_input',
  MODELING: 'modeling',
  RESULTS: 'results',
}

export const STAGE_LABELS = {
  [STAGES.INPUT]: 'Input',
  [STAGES.ARCHITECTURE]: 'Architecture',
  [STAGES.DATA]: 'Data Gathering',
  [STAGES.USER_INPUT]: 'Variable Input',
  [STAGES.MODELING]: 'Modeling',
  [STAGES.RESULTS]: 'Results',
}

export const STAGE_ORDER = [
  STAGES.INPUT,
  STAGES.ARCHITECTURE,
  STAGES.DATA,
  STAGES.USER_INPUT,
  STAGES.MODELING,
  STAGES.RESULTS,
]

export const MODEL_TYPES = [
  'Bayesian Network',
  'Monte Carlo Simulation',
  'Logistic Regression',
  'ELO Rating System',
  'Weighted Ensemble',
  'Time Series (ARIMA)',
  'Random Forest',
  'Kelly Criterion',
]

export const EXAMPLE_PREDICTIONS = [
  'Winner of the 2025 Masters Tournament',
  'Will the Fed cut rates before December 2025?',
  'Best Picture winner at the 2026 Oscars',
  'NBA Championship winner 2025-26 season',
  'US Presidential election 2028 winner',
  'Apple stock price at end of Q3 2025',
  'Will Bitcoin hit $150k in 2025?',
  'Next Premier League champion',
]

export const CONFIDENCE_LABELS = {
  90: 'Very High',
  75: 'High',
  60: 'Moderate',
  45: 'Low',
  0: 'Very Low',
}

export const VALUE_RATINGS = ['Excellent', 'Good', 'Fair', 'Poor']
