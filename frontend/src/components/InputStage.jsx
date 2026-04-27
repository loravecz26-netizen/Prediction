import { useState } from 'react'
import { motion } from 'framer-motion'
import { EXAMPLE_PREDICTIONS } from '../lib/constants'

export default function InputStage({ onSubmit, isLoading }) {
  const [topic, setTopic] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = topic.trim()
    if (trimmed && !isLoading) onSubmit(trimmed)
  }

  const handleExample = (example) => {
    setTopic(example)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      {/* Hero */}
      <div className="text-center mb-10">
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="text-6xl mb-4 inline-block select-none"
        >
          ◈
        </motion.div>
        <h1 className="text-3xl font-bold text-oracle-text mb-2 tracking-tight">
          ORACLE
        </h1>
        <p className="text-oracle-muted text-sm">
          AI-Powered Universal Prediction Engine
        </p>
        <div className="flex gap-2 justify-center mt-3 flex-wrap">
          {['Sports', 'Finance', 'Entertainment', 'Politics', 'Any Domain'].map(tag => (
            <span key={tag} className="px-2 py-0.5 bg-oracle-border/50 text-oracle-muted text-xs rounded">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Input form */}
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="relative">
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
            placeholder="Enter any prediction topic... e.g. 'Winner of the 2025 Masters Tournament'"
            disabled={isLoading}
            rows={3}
            className="
              w-full bg-oracle-card border border-oracle-border rounded-lg
              px-4 py-3 text-oracle-text placeholder-oracle-muted
              focus:outline-none focus:border-oracle-accent
              resize-none transition-colors text-sm
              disabled:opacity-50
            "
          />
        </div>
        <div className="flex justify-end mt-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={!topic.trim() || isLoading}
            className="
              px-6 py-2.5 bg-oracle-accent text-white rounded-lg font-semibold text-sm
              disabled:opacity-40 disabled:cursor-not-allowed
              hover:bg-blue-500 transition-colors
            "
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="inline-block"
                >
                  ◈
                </motion.span>
                Running...
              </span>
            ) : (
              'Run Prediction →'
            )}
          </motion.button>
        </div>
      </form>

      {/* Example topics */}
      <div>
        <p className="text-oracle-muted text-xs mb-3 uppercase tracking-wider">
          Quick examples
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {EXAMPLE_PREDICTIONS.map((example) => (
            <motion.button
              key={example}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleExample(example)}
              disabled={isLoading}
              className="
                text-left px-3 py-2 bg-oracle-card border border-oracle-border rounded
                text-oracle-muted hover:text-oracle-text hover:border-oracle-accent/50
                text-xs transition-all disabled:opacity-40
              "
            >
              {example}
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
