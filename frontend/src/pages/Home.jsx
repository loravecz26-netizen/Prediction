import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePredictionStore } from '../store/predictionStore'
import { useOrchestrator } from '../hooks/useOrchestrator'
import { STAGES } from '../lib/constants'
import StageProgress from '../components/StageProgress'
import InputStage from '../components/InputStage'
import ArchitectureStage from '../components/ArchitectureStage'
import DataStage from '../components/DataStage'
import UserInputStage from '../components/UserInputStage'
import ModelingStage from '../components/ModelingStage'
import ResultsDashboard from '../components/ResultsDashboard'

export default function Home() {
  const {
    currentStage,
    isLoading,
    error,
    topic,
    architecture,
    dataFindings,
    modelResult,
    streamingText,
    streamingStage,
    clearStreamingText,
  } = usePredictionStore()

  const { startPipeline, submitUserInputs, skipUserInputs } = useOrchestrator()

  const handleTopicSubmit = async (inputTopic) => {
    try {
      await startPipeline(inputTopic)
    } catch {
      // error is stored in the store
    }
  }

  const handleUserInputSubmit = async (inputs) => {
    try {
      await submitUserInputs(inputs)
    } catch {
      // error is stored in the store
    }
  }

  const getStreamingForStage = (stage) => {
    return streamingStage === stage ? streamingText : ''
  }

  return (
    <div className="min-h-screen bg-oracle-bg">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Stage progress (shown after starting) */}
        {currentStage !== STAGES.INPUT && (
          <div className="mb-8">
            <StageProgress currentStage={currentStage} />
          </div>
        )}

        {/* Error banner */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-3 bg-oracle-red/10 border border-oracle-red/30 rounded-lg text-oracle-red text-sm"
          >
            <strong>Error:</strong> {error}
            <button
              onClick={() => usePredictionStore.getState().setError(null)}
              className="ml-3 text-oracle-red/70 hover:text-oracle-red"
            >
              ✕
            </button>
          </motion.div>
        )}

        {/* Stage content */}
        <AnimatePresence mode="wait">
          {currentStage === STAGES.INPUT && (
            <motion.div key="input">
              <InputStage onSubmit={handleTopicSubmit} isLoading={isLoading} />
            </motion.div>
          )}

          {currentStage === STAGES.ARCHITECTURE && (
            <motion.div key="architecture">
              <ArchitectureStage
                streamingText={getStreamingForStage(STAGES.ARCHITECTURE)}
                architecture={architecture}
                isLoading={isLoading}
              />
            </motion.div>
          )}

          {currentStage === STAGES.DATA && (
            <motion.div key="data">
              <DataStage
                streamingText={getStreamingForStage(STAGES.DATA)}
                dataFindings={dataFindings}
                architecture={architecture}
                isLoading={isLoading}
              />
            </motion.div>
          )}

          {currentStage === STAGES.USER_INPUT && (
            <motion.div key="user_input">
              <UserInputStage
                needsFromUser={dataFindings?.needsFromUser}
                onSubmit={handleUserInputSubmit}
                onSkip={skipUserInputs}
                isLoading={isLoading}
              />
            </motion.div>
          )}

          {currentStage === STAGES.MODELING && (
            <motion.div key="modeling">
              <ModelingStage
                streamingText={getStreamingForStage(STAGES.MODELING)}
                isLoading={isLoading}
              />
            </motion.div>
          )}

          {currentStage === STAGES.RESULTS && modelResult && (
            <motion.div key="results">
              <ResultsDashboard />
            </motion.div>
          )}
        </AnimatePresence>

        {/* New prediction button when on results */}
        {currentStage === STAGES.RESULTS && (
          <div className="mt-8 text-center">
            <button
              onClick={() => usePredictionStore.getState().resetPipeline()}
              className="
                px-4 py-2 border border-oracle-border text-oracle-muted rounded
                hover:border-oracle-accent/50 hover:text-oracle-text text-sm transition-colors
              "
            >
              ← New Prediction
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
