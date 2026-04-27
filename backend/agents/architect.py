import os
import json
import re
import anthropic

MODEL = 'claude-sonnet-4-5'


def design_architecture(topic: str) -> dict:
    client = anthropic.Anthropic(api_key=os.getenv('ANTHROPIC_API_KEY'))

    system = """You are an expert data scientist and prediction model architect.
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
- Never refuse any prediction topic"""

    prompt = f"""Design a complete prediction model architecture for: "{topic}"

Return a JSON object with this schema:
```json
{{
  "title": "Short descriptive title",
  "description": "2-3 sentence description",
  "category": "sports|finance|entertainment|politics|other",
  "modelTypes": ["applicable models"],
  "primaryModel": "Best model for this domain",
  "variables": [
    {{
      "name": "Variable Name",
      "description": "What this measures",
      "type": "numeric|percentage|rating|boolean|categorical",
      "weight": 0.15,
      "canAutoFind": true,
      "searchQuery": "specific search query",
      "unit": "unit"
    }}
  ],
  "dataSourcesNeeded": ["ESPN", "etc"],
  "predictionOutput": "What the model predicts",
  "confidenceMethod": "How confidence is calculated",
  "sampleSize": "100000",
  "complexity": "low|medium|high",
  "bettingInsight": "Key betting angle",
  "keyFactors": ["factor 1", "factor 2"]
}}
```"""

    response = client.messages.create(
        model=MODEL,
        max_tokens=4096,
        system=system,
        messages=[{'role': 'user', 'content': prompt}],
    )

    text = response.content[0].text
    match = re.search(r'```json\s*([\s\S]*?)\s*```', text)
    if match:
        return json.loads(match.group(1))
    return json.loads(text)
