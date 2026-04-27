/**
 * Safely extracts and parses JSON from a string that may contain
 * markdown code blocks (```json ... ```) or raw JSON.
 */
export function extractJSON(text) {
  if (!text) return null

  // Try ```json ... ``` block first
  const jsonBlockMatch = text.match(/```json\s*([\s\S]*?)\s*```/)
  if (jsonBlockMatch) {
    try {
      return JSON.parse(jsonBlockMatch[1])
    } catch {
      // fall through
    }
  }

  // Try ``` ... ``` (no language tag)
  const codeBlockMatch = text.match(/```\s*([\s\S]*?)\s*```/)
  if (codeBlockMatch) {
    try {
      return JSON.parse(codeBlockMatch[1])
    } catch {
      // fall through
    }
  }

  // Try to find outermost { ... } or [ ... ]
  const objectMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/)
  if (objectMatch) {
    try {
      return JSON.parse(objectMatch[1])
    } catch {
      // fall through
    }
  }

  // Last resort: try parsing the whole string
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export function safeJSON(text, fallback = null) {
  const result = extractJSON(text)
  return result !== null ? result : fallback
}
