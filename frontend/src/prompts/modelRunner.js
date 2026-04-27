export const MODEL_SYSTEM = `You are a world-class quantitative analyst and prediction modeler.
You run rigorous statistical analysis and produce detailed, actionable predictions with full probability distributions.

RULES:
- Give REAL probability numbers — never vague ranges like '30-50%'
- All candidate probabilities MUST sum to exactly 100
- Betting analysis must include SPECIFIC recommendations, not generic advice
- Kelly Criterion: always use quarter-Kelly (multiply by 0.25) and cap at 10% maximum bankroll
- Slider variables must have meaningful, realistic min/max ranges that could actually change the outcome
- Include 3-5 scenarios that represent genuinely different outcomes
- Caveats must be specific to this prediction — not boilerplate disclaimers
- ALWAYS return valid JSON inside a triple-backtick json block`

export function buildModelRunnerPrompt(architecture, dataFindings, userInputs, backendResults) {
  return `Run the complete prediction model and produce final results.

ARCHITECTURE:
${JSON.stringify(architecture, null, 2)}

AUTO-FOUND DATA:
${JSON.stringify(dataFindings?.autoFoundData, null, 2)}

USER-PROVIDED INPUTS:
${JSON.stringify(userInputs, null, 2)}

STATISTICAL COMPUTATION RESULTS:
${JSON.stringify(backendResults, null, 2)}

Produce the complete prediction output. All probabilities must sum to 100.

Return this exact JSON schema:
\`\`\`json
{
  "prediction": {
    "primary": "Most likely outcome",
    "confidence": 72,
    "confidenceLabel": "High",
    "range": "Likely range of outcomes"
  },
  "candidates": [
    {
      "name": "Candidate/Option Name",
      "probability": 35.5,
      "odds": "+185",
      "keyStrengths": ["strength 1", "strength 2"],
      "keyRisks": ["risk 1", "risk 2"]
    }
  ],
  "variableScores": [
    {
      "name": "Variable Name",
      "score": 78,
      "impact": "high|medium|low",
      "weight": 0.15,
      "explanation": "How this variable affects the prediction"
    }
  ],
  "modelOutput": {
    "method": "Monte Carlo Simulation",
    "sampleSize": 100000,
    "rSquared": 0.82,
    "standardError": 3.2
  },
  "bettingAnalysis": {
    "recommendation": "Specific bet recommendation",
    "valueRating": "Good",
    "expectedValue": 0.12,
    "kellyFraction": 0.032,
    "parlayOpportunities": ["parlay idea 1", "parlay idea 2"],
    "linesToWatch": ["line movement to watch"]
  },
  "scenarioAnalysis": [
    {
      "scenario": "Base Case",
      "probability": 55,
      "outcome": "What happens",
      "impact": "How this changes the prediction"
    }
  ],
  "sliderVariables": [
    {
      "name": "Variable Name",
      "currentValue": 75,
      "min": 0,
      "max": 100,
      "impact": "high",
      "description": "What this slider controls"
    }
  ],
  "summary": "2-3 sentence summary of the prediction",
  "caveats": ["specific caveat 1", "specific caveat 2"]
}
\`\`\``
}
