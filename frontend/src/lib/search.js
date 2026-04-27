/**
 * Tavily web search wrapper.
 * Runs searches via the Tavily API and returns structured results.
 */

const TAVILY_BASE_URL = 'https://api.tavily.com'

function getApiKey() {
  const key = import.meta.env.VITE_TAVILY_API_KEY
  if (!key) throw new Error('VITE_TAVILY_API_KEY is not set')
  return key
}

/**
 * Run a single Tavily search query.
 */
export async function searchWeb(query, options = {}) {
  const apiKey = getApiKey()

  const body = {
    api_key: apiKey,
    query,
    search_depth: options.depth || 'basic',
    include_answer: options.includeAnswer !== false,
    include_raw_content: false,
    max_results: options.maxResults || 5,
    include_domains: options.domains || [],
    exclude_domains: options.excludeDomains || [],
  }

  const response = await fetch(`${TAVILY_BASE_URL}/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Tavily search failed: ${response.status} ${err}`)
  }

  const data = await response.json()
  return {
    query,
    answer: data.answer || '',
    results: (data.results || []).map(r => ({
      title: r.title,
      url: r.url,
      content: r.content,
      score: r.score,
    })),
  }
}

/**
 * Run multiple searches in parallel.
 * Returns array of results in same order as queries.
 */
export async function searchParallel(queries) {
  const searches = queries.map(q =>
    typeof q === 'string'
      ? searchWeb(q)
      : searchWeb(q.query, q.options)
  )
  return Promise.all(searches)
}

/**
 * Format search results for feeding into Claude.
 */
export function formatSearchResults(results) {
  return results.map((r, i) => {
    const snippets = r.results.slice(0, 3).map(s =>
      `  - [${s.title}]: ${s.content.slice(0, 300)}`
    ).join('\n')
    return `### Search ${i + 1}: "${r.query}"\nAnswer: ${r.answer}\nSources:\n${snippets}`
  }).join('\n\n')
}
