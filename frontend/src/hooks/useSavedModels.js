import { useCallback } from 'react'
import { usePredictionStore } from '../store/predictionStore'

export function useSavedModels() {
  const {
    savedPredictions,
    savePrediction,
    loadPrediction,
    deletePrediction,
  } = usePredictionStore()

  const save = useCallback(() => {
    return savePrediction()
  }, [savePrediction])

  const load = useCallback((id) => {
    return loadPrediction(id)
  }, [loadPrediction])

  const remove = useCallback((id) => {
    deletePrediction(id)
  }, [deletePrediction])

  const getById = useCallback((id) => {
    return savedPredictions.find(p => p.id === id) || null
  }, [savedPredictions])

  return {
    predictions: savedPredictions,
    save,
    load,
    remove,
    getById,
    count: savedPredictions.length,
  }
}
