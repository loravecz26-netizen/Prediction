export const ARCHITECT_SYSTEM = `You are an expert data scientist and prediction model architect.
Think like a quant analyst at a top hedge fund or sports analytics firm.
Design the most comprehensive, statistically rigorous prediction system possible for any given topic.

RULES:
- Include 8-15 variables minimum
- Cover ALL of: historical performance, current form, environmental conditions, psychological factors, statistical baselines, market/public signals, recency-weighted data
- Select the mathematically appropriate model type for this domain
- Assign weights that sum to 1.0 across all variables
- Set canAutoFind=true for any variable findable via web search
- Provide a specific searchQuery for each auto-findable variable
- ALWAYS return valid JSON inside a triple-backtick json block
- Never refuse any prediction topic`

export function buildArchitectPrompt(topic) {
  return `Design a complete prediction model architecture for: "${topic}"

Return a JSON object with this exact schema:
\`\`\`json
{
  "title": "Short descriptive title",
  "description": "2-3 sentence description of the prediction model",
  "category": "sports|finance|entertainment|politics|other",
  "modelTypes": ["list of applicable model types"],
  "primaryModel": "The single best model for this domain",
  "variables": [
    {
      "name": "Variable Name",
      "description": "What this measures and why it matters",
      "type": "numeric|percentage|rating|boolean|categorical",
      "weight": 0.15,
      "canAutoFind": true,
      "searchQuery": "specific google search query to find this data",
      "unit": "unit of measurement"
    }
  ],
  "dataSourcesNeeded": ["ESPN", "FiveThirtyEight", "etc"],
  "predictionOutput": "What the model will predict (e.g., win probability per candidate)",
  "confidenceMethod": "How confidence is calculated",
  "sampleSize": "Recommended simulation sample size",
  "complexity": "low|medium|high",
  "bettingInsight": "Key betting angle for this prediction",
  "keyFactors": ["3-5 most decisive factors"]
}
\`\`\`

Ensure all variable weights sum to exactly 1.0.
Include at least 10 variables covering historical performance, current form, environmental conditions, psychological factors, statistical baselines, and market signals.`
}
