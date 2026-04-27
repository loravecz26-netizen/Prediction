import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STAGES } from '../lib/constants'

const initialState = {
  // Pipeline stage
  currentStage: STAGES.INPUT,
  topic: '',
  isLoading: false,
  error: null,

  // Agent outputs
  architecture: null,
  dataFindings: null,
  userInputs: {},
  modelResult: null,
  recalcResult: null,

  // Streaming
  streamingText: '',
  streamingStage: null,

  // Saved predictions
  savedPredictions: [],
}

export const usePredictionStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      setTopic: (topic) => set({ topic }),
      setStage: (stage) => set({ currentStage: stage }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),

      setArchitecture: (architecture) => set({ architecture }),
      setDataFindings: (dataFindings) => set({ dataFindings }),
      setUserInputs: (userInputs) => set({ userInputs }),
      updateUserInput: (name, value) =>
        set(state => ({
          userInputs: { ...state.userInputs, [name]: value }
        })),
      setModelResult: (modelResult) => set({ modelResult }),
      setRecalcResult: (recalcResult) => set({ recalcResult }),

      appendStreamingText: (chunk) =>
        set(state => ({ streamingText: state.streamingText + chunk })),
      clearStreamingText: () => set({ streamingText: '' }),
      setStreamingStage: (stage) => set({ streamingStage: stage }),

      savePrediction: () => {
        const state = get()
        if (!state.modelResult) return

        const prediction = {
          id: crypto.randomUUID(),
          topic: state.topic,
          architecture: state.architecture,
          dataFindings: state.dataFindings,
          modelResult: state.modelResult,
          createdAt: new Date().toISOString(),
        }

        set(state => ({
          savedPredictions: [prediction, ...state.savedPredictions].slice(0, 50)
        }))

        return prediction.id
      },

      loadPrediction: (id) => {
        const state = get()
        const prediction = state.savedPredictions.find(p => p.id === id)
        if (!prediction) return false

        set({
          topic: prediction.topic,
          architecture: prediction.architecture,
          dataFindings: prediction.dataFindings,
          modelResult: prediction.modelResult,
          recalcResult: null,
          currentStage: STAGES.RESULTS,
          streamingText: '',
        })
        return true
      },

      deletePrediction: (id) =>
        set(state => ({
          savedPredictions: state.savedPredictions.filter(p => p.id !== id)
        })),

      resetPipeline: () => set({
        currentStage: STAGES.INPUT,
        topic: '',
        isLoading: false,
        error: null,
        architecture: null,
        dataFindings: null,
        userInputs: {},
        modelResult: null,
        recalcResult: null,
        streamingText: '',
        streamingStage: null,
      }),
    }),
    {
      name: 'oracle-predictions',
      partialize: (state) => ({
        savedPredictions: state.savedPredictions,
      }),
    }
  )
)
