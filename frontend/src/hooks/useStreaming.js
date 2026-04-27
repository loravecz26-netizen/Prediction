import { useState, useRef, useCallback } from 'react'
import { streamClaude } from '../lib/claude'
import { extractJSON } from '../lib/parseJSON'

export function useStreaming() {
  const [text, setText] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState(null)
  const abortRef = useRef(false)

  const stream = useCallback(async ({ system, messages, onChunk, maxTokens } = {}) => {
    abortRef.current = false
    setIsStreaming(true)
    setError(null)
    setText('')

    let fullText = ''

    try {
      fullText = await streamClaude({
        system,
        messages,
        maxTokens,
        onChunk: (chunk, accumulated) => {
          if (abortRef.current) return
          setText(accumulated)
          onChunk?.(chunk, accumulated)
        },
      })
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsStreaming(false)
    }

    return fullText
  }, [])

  const abort = useCallback(() => {
    abortRef.current = true
    setIsStreaming(false)
  }, [])

  const reset = useCallback(() => {
    setText('')
    setError(null)
    setIsStreaming(false)
  }, [])

  return { text, isStreaming, error, stream, abort, reset }
}

export function useStreamingWithJSON() {
  const streaming = useStreaming()
  const [parsedJSON, setParsedJSON] = useState(null)

  const streamAndParse = useCallback(async (options) => {
    setParsedJSON(null)
    const fullText = await streaming.stream(options)
    const json = extractJSON(fullText)
    setParsedJSON(json)
    return { text: fullText, json }
  }, [streaming])

  return { ...streaming, parsedJSON, streamAndParse }
}
