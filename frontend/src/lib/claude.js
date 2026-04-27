import Anthropic from '@anthropic-ai/sdk'

const MODEL = 'claude-sonnet-4-5'

function getClient() {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('VITE_ANTHROPIC_API_KEY is not set')
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
}

/**
 * Stream a Claude response, calling onChunk with each text delta.
 * Returns the full accumulated text.
 */
export async function streamClaude({ system, messages, onChunk, maxTokens = 4096 }) {
  const client = getClient()

  let fullText = ''

  const stream = await client.messages.stream({
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages,
  })

  for await (const event of stream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta'
    ) {
      fullText += event.delta.text
      onChunk?.(event.delta.text, fullText)
    }
  }

  return fullText
}

/**
 * Non-streaming Claude call. Returns full text response.
 */
export async function callClaude({ system, messages, maxTokens = 4096 }) {
  const client = getClient()

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages,
  })

  return response.content[0]?.text ?? ''
}
