import { useState, useCallback } from 'react'
import { usePredictionStore } from '../store/predictionStore'
import { callClaude } from '../lib/claude'
import { extractJSON } from '../lib/parseJSON'
import { RECALC_SYSTEM, buildRecalcPrompt } from '../prompts/recalculator'

export function useRecalculate() {
  const { modelResult, recalcResult, setRecalcResult } = usePredictionStore()
  const [isRecalculating, setIsRecalculating] = useState(false)
  const [error, setError] = useState(null)

  const activeResult = recalcResult || modelResult

  const recalculate = useCallback(async (sliderValues) => {
    if (!modelResult) return
    setIsRecalculating(true)
    setError(null)

    try {
      const prompt = buildRecalcPrompt(modelResult, sliderValues)

      const fullText = await callClaude({
        system: RECALC_SYSTEM,
        messages: [{ role: 'user', content: prompt }],
        maxTokens: 3000,
      })

      const updated = extractJSON(fullText)
      if (!updated) throw new Error('Recalculator returned invalid JSON')

      // Merge with original result to preserve fields the recalculator doesn't return
      const merged = {
        ...modelResult,
        ...updated,
        variableScores: modelResult.variableScores,
        modelOutput: modelResult.modelOutput,
        scenarioAnalysis: updated.scenarioAnalysis || modelResult.scenarioAnalysis,
      }

      setRecalcResult(merged)
      return merged
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsRecalculating(false)
    }
  }, [modelResult, setRecalcResult])

  const reset = useCallback(() => {
    setRecalcResult(null)
    setError(null)
  }, [setRecalcResult])

  return {
    activeResult,
    isRecalculating,
    error,
    recalculate,
    reset,
    hasRecalculated: !!recalcResult,
  }
}
