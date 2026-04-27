import { motion } from 'framer-motion'
import StreamingText from './StreamingText'

const STEPS = [
  'Initializing statistical model...',
  'Computing probability distributions...',
  'Running Monte Carlo simulations...',
  'Calculating Kelly fractions...',
  'Generating scenario analysis...',
  'Synthesizing final prediction...',
]

export default function ModelingStage({ streamingText, isLoading }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-3xl mx-auto"
    >
      <div className="mb-6">
        <h2 className="text-lg font-bold text-oracle-accent mb-1">Agent 3 — Model Runner</h2>
        <p className="text-oracle-muted text-sm">Executing statistical model and generating prediction...</p>
      </div>

      {isLoading && (
        <div className="bg-oracle-card border border-oracle-border rounded-lg p-4 mb-4">
          <div className="space-y-3">
            {STEPS.map((step, i) => (
              <motion.div
                key={step}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.8 }}
                className="flex items-center gap-3 text-xs"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.8 }}
                  className="w-1.5 h-1.5 rounded-full bg-oracle-accent flex-shrink-0"
                />
                <span className="text-oracle-muted">{step}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-oracle-card border border-oracle-border rounded-lg p-4 max-h-64 overflow-y-auto">
        <StreamingText text={streamingText} showCursor={isLoading} />
      </div>
    </motion.div>
  )
}
