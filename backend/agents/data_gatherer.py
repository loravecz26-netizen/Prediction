import os
import json
import re
import anthropic
from data.search import search_web

MODEL = 'claude-sonnet-4-5'


def gather_data(architecture: dict) -> dict:
    client = anthropic.Anthropic(api_key=os.getenv('ANTHROPIC_API_KEY'))
    variables = architecture.get('variables', [])
    auto_find = [v for v in variables if v.get('canAutoFind') and v.get('searchQuery')]

    search_results = ''
    for var in auto_find[:10]:  # limit to 10 searches
        result = search_web(var['searchQuery'])
        snippets = '\n'.join([
            f"  [{r['title']}]: {r['content'][:200]}"
            for r in result.get('results', [])[:3]
        ])
        search_results += f"\n### {var['name']}: \"{var['searchQuery']}\"\n"
        search_results += f"Answer: {result.get('answer', 'No direct answer')}\n{snippets}\n"

    system = """You are a senior research analyst who finds and synthesizes real data for quantitative prediction models.
RULES:
- Extract concrete values from search results where possible
- Rate confidence: high (direct data found), medium (estimated), low (rough estimate only)
- Provide 3-5 early insights
- ALWAYS return valid JSON inside a triple-backtick json block"""

    prompt = f"""Analyze these web search results for: "{architecture.get('title', '')}"

SEARCH RESULTS:
{search_results}

Return JSON:
```json
{{
  "autoFoundData": {{
    "variableName": {{
      "value": "extracted value",
      "confidence": "high|medium|low",
      "source": "source",
      "notes": "context"
    }}
  }},
  "needsFromUser": [
    {{
      "name": "Variable Name",
      "description": "Why needed",
      "type": "numeric|percentage|rating|boolean|categorical",
      "options": [],
      "placeholder": "e.g. 85",
      "unit": "",
      "whyImportant": "impact on prediction"
    }}
  ],
  "dataQuality": "high|medium|low",
  "modelReadiness": 70,
  "insights": ["insight 1", "insight 2", "insight 3"]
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
