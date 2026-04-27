export const RECALC_SYSTEM = `You are a quantitative analyst recalculating a prediction model based on adjusted variable values.

You receive the original prediction and new slider values.
Update probabilities and betting recommendations accordingly.
Be precise — show how each changed variable shifts the outcome.
Keep response focused: only update what changed.
ALWAYS return valid JSON inside a triple-backtick json block`

export function buildRecalcPrompt(originalResult, sliderValues) {
  const changes = Object.entries(sliderValues)
    .map(([name, value]) => {
      const original = originalResult.sliderVariables?.find(s => s.name === name)
      if (!original) return `${name}: ${value}`
      return `${name}: ${original.currentValue} → ${value} (${value > original.currentValue ? '+' : ''}${value - original.currentValue})`
    })
    .join('\n')

  return `Recalculate the prediction with these adjusted variable values:

CHANGED VARIABLES:
${changes}

ORIGINAL PREDICTION SUMMARY:
- Primary: ${originalResult.prediction?.primary}
- Confidence: ${originalResult.prediction?.confidence}%
- Top candidate probabilities: ${originalResult.candidates?.slice(0, 3).map(c => `${c.name}: ${c.probability}%`).join(', ')}

ORIGINAL CANDIDATES:
${JSON.stringify(originalResult.candidates, null, 2)}

ORIGINAL SLIDER VARIABLES:
${JSON.stringify(originalResult.sliderVariables, null, 2)}

Recalculate and return updated JSON:
\`\`\`json
{
  "prediction": {
    "primary": "updated primary prediction",
    "confidence": 0,
    "confidenceLabel": "updated label",
    "range": "updated range"
  },
  "candidates": [
    {
      "name": "candidate name",
      "probability": 0,
      "odds": "updated odds",
      "keyStrengths": [],
      "keyRisks": []
    }
  ],
  "sliderVariables": [],
  "bettingAnalysis": {
    "recommendation": "updated recommendation",
    "valueRating": "updated rating",
    "expectedValue": 0,
    "kellyFraction": 0,
    "parlayOpportunities": [],
    "linesToWatch": []
  },
  "summary": "Updated summary explaining what changed and why",
  "changedFactors": ["What specifically changed and how it affected the model"]
}
\`\`\`

All candidate probabilities must still sum to 100.`
}
