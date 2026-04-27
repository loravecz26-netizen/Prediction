import { useCallback } from 'react'
import { usePredictionStore } from '../store/predictionStore'
import { STAGES } from '../lib/constants'
import { streamClaude } from '../lib/claude'
import { extractJSON } from '../lib/parseJSON'
import { searchParallel, formatSearchResults } from '../lib/search'
import { ARCHITECT_SYSTEM, buildArchitectPrompt } from '../prompts/architect'
import { DATA_SYSTEM, buildDataGathererPrompt } from '../prompts/dataGatherer'
import { MODEL_SYSTEM, buildModelRunnerPrompt } from '../prompts/modelRunner'

export function useOrchestrator() {
  const store = usePredictionStore()

  const runArchitect = useCallback(async (topic) => {
    store.setStage(STAGES.ARCHITECTURE)
    store.setLoading(true)
    store.clearStreamingText()
    store.setStreamingStage(STAGES.ARCHITECTURE)

    try {
      const fullText = await streamClaude({
        system: ARCHITECT_SYSTEM,
        messages: [{ role: 'user', content: buildArchitectPrompt(topic) }],
        maxTokens: 4096,
        onChunk: (_, accumulated) => store.appendStreamingText(accumulated.slice(store.streamingText?.length || 0)),
      })

      const architecture = extractJSON(fullText)
      if (!architecture) throw new Error('Architect agent returned invalid JSON')

      store.setArchitecture(architecture)
      return architecture
    } finally {
      store.setLoading(false)
    }
  }, [store])

  const runDataGatherer = useCallback(async (architecture) => {
    store.setStage(STAGES.DATA)
    store.setLoading(true)
    store.clearStreamingText()
    store.setStreamingStage(STAGES.DATA)

    try {
      // Find all auto-findable variables
      const autoFindVars = (architecture.variables || []).filter(v => v.canAutoFind && v.searchQuery)

      let searchResults = ''
      if (autoFindVars.length > 0) {
        try {
          const results = await searchParallel(autoFindVars.map(v => v.searchQuery))
          searchResults = formatSearchResults(results)
        } catch (err) {
          // Tavily might not be configured — continue without search data
          searchResults = autoFindVars.map(v =>
            `### Search: "${v.searchQuery}"\nNo results available — API key may not be configured.`
          ).join('\n\n')
        }
      }

      const prompt = buildDataGathererPrompt(architecture, searchResults)

      const fullText = await streamClaude({
        system: DATA_SYSTEM,
        messages: [{ role: 'user', content: prompt }],
        maxTokens: 4096,
        onChunk: (chunk) => store.appendStreamingText(chunk),
      })

      const dataFindings = extractJSON(fullText)
      if (!dataFindings) throw new Error('Data gatherer returned invalid JSON')

      store.setDataFindings(dataFindings)
      return dataFindings
    } finally {
      store.setLoading(false)
    }
  }, [store])

  const runModelRunner = useCallback(async (architecture, dataFindings, userInputs) => {
    store.setStage(STAGES.MODELING)
    store.setLoading(true)
    store.clearStreamingText()
    store.setStreamingStage(STAGES.MODELING)

    try {
      // Attempt to call Python backend
      let backendResults = null
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
        const response = await fetch(`${backendUrl}/api/run-model`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ architecture, dataFindings, userInputs }),
          signal: AbortSignal.timeout(15000),
        })
        if (response.ok) {
          backendResults = await response.json()
        }
      } catch {
        // Backend not available — Claude will do its own statistical reasoning
      }

      const prompt = buildModelRunnerPrompt(architecture, dataFindings, userInputs, backendResults)

      const fullText = await streamClaude({
        system: MODEL_SYSTEM,
        messages: [{ role: 'user', content: prompt }],
        maxTokens: 6000,
        onChunk: (chunk) => store.appendStreamingText(chunk),
      })

      const modelResult = extractJSON(fullText)
      if (!modelResult) throw new Error('Model runner returned invalid JSON')

      store.setModelResult(modelResult)
      store.setStage(STAGES.RESULTS)
      return modelResult
    } finally {
      store.setLoading(false)
      store.setStreamingStage(null)
    }
  }, [store])

  const startPipeline = useCallback(async (topic) => {
    store.resetPipeline()
    store.setTopic(topic)
    store.setError(null)

    try {
      const architecture = await runArchitect(topic)

      const dataFindings = await runDataGatherer(architecture)

      // If there are variables needing user input, pause here
      if (dataFindings.needsFromUser?.length > 0) {
        store.setStage(STAGES.USER_INPUT)
        return { architecture, dataFindings, waitingForUserInput: true }
      }

      // Otherwise run model immediately
      const modelResult = await runModelRunner(architecture, dataFindings, {})
      return { architecture, dataFindings, modelResult }
    } catch (err) {
      store.setError(err.message)
      store.setLoading(false)
      throw err
    }
  }, [runArchitect, runDataGatherer, runModelRunner, store])

  const submitUserInputs = useCallback(async (inputs) => {
    const { architecture, dataFindings } = usePredictionStore.getState()
    store.setUserInputs(inputs)
    store.setError(null)

    try {
      const modelResult = await runModelRunner(architecture, dataFindings, inputs)
      return modelResult
    } catch (err) {
      store.setError(err.message)
      throw err
    }
  }, [runModelRunner, store])

  const skipUserInputs = useCallback(async () => {
    return submitUserInputs({})
  }, [submitUserInputs])

  return {
    startPipeline,
    submitUserInputs,
    skipUserInputs,
    runArchitect,
    runDataGatherer,
    runModelRunner,
  }
}
