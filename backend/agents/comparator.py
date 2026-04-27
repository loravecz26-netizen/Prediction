import os
import json
import re
import anthropic

MODEL = 'claude-sonnet-4-5'


def compare_predictions(prediction_a: dict, prediction_b: dict) -> dict:
    client = anthropic.Anthropic(api_key=os.getenv('ANTHROPIC_API_KEY'))

    system = """You are a quantitative analyst comparing two prediction models side by side.
Identify key differences, risk profiles, and combined strategy.
ALWAYS return valid JSON inside a triple-backtick json block."""

    def summarize(p: dict) -> str:
        result = p.get('modelResult', {})
        pred = result.get('prediction', {})
        candidates = result.get('candidates', [])[:3]
        betting = result.get('bettingAnalysis', {})
        return f"""Topic: {p.get('topic', 'Unknown')}
Primary: {pred.get('primary', 'Unknown')}
Confidence: {pred.get('confidence', 0)}%
Top candidates: {', '.join(f"{c['name']}: {c['probability']}%" for c in candidates)}
Recommendation: {betting.get('recommendation', 'N/A')}
Value: {betting.get('valueRating', 'N/A')} | EV: {betting.get('expectedValue', 0)}"""

    prompt = f"""Compare these two predictions:

PREDICTION A:
{summarize(prediction_a)}

PREDICTION B:
{summarize(prediction_b)}

Return JSON:
```json
{{
  "differentiators": ["key differentiating factor 1", "factor 2"],
  "higherCertainty": "A or B and why",
  "correlations": ["any correlation between predictions"],
  "combinedStrategy": "optimal combined approach",
  "parlayOpportunity": "parlay possibility and reasoning",
  "riskComparison": "risk profile comparison",
  "summary": "2-3 sentence synthesis"
}}
```"""

    response = client.messages.create(
        model=MODEL,
        max_tokens=2048,
        system=system,
        messages=[{'role': 'user', 'content': prompt}],
    )

    text = response.content[0].text
    match = re.search(r'```json\s*([\s\S]*?)\s*```', text)
    if match:
        return json.loads(match.group(1))
    return json.loads(text)
