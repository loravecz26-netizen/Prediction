import os
import asyncio
from typing import Optional

try:
    from tavily import TavilyClient
    _tavily = TavilyClient(api_key=os.getenv('TAVILY_API_KEY', ''))
    TAVILY_AVAILABLE = bool(os.getenv('TAVILY_API_KEY'))
except Exception:
    TAVILY_AVAILABLE = False
    _tavily = None


def search_web(query: str, max_results: int = 5) -> dict:
    if not TAVILY_AVAILABLE or not _tavily:
        return {'query': query, 'answer': '', 'results': []}
    try:
        response = _tavily.search(
            query=query,
            search_depth='basic',
            include_answer=True,
            max_results=max_results,
        )
        return {
            'query': query,
            'answer': response.get('answer', ''),
            'results': [
                {'title': r.get('title', ''), 'url': r.get('url', ''), 'content': r.get('content', '')}
                for r in response.get('results', [])
            ],
        }
    except Exception as e:
        return {'query': query, 'answer': '', 'results': [], 'error': str(e)}


async def search_parallel(queries: list[str]) -> list[dict]:
    loop = asyncio.get_event_loop()
    tasks = [loop.run_in_executor(None, search_web, q) for q in queries]
    return await asyncio.gather(*tasks)
