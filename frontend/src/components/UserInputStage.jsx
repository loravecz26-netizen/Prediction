import { useState } from 'react'
import { motion } from 'framer-motion'

export default function UserInputStage({ needsFromUser, onSubmit, onSkip, isLoading }) {
  const [inputs, setInputs] = useState({})

  const handleChange = (name, value) => {
    setInputs(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(inputs)
  }

  if (!needsFromUser?.length) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="mb-6">
        <h2 className="text-lg font-bold text-oracle-accent mb-1">Variable Input</h2>
        <p className="text-oracle-muted text-sm">
          Provide these values to improve prediction accuracy. You can skip any field.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-4 mb-6">
          {needsFromUser.map((field) => (
            <motion.div
              key={field.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-oracle-card border border-oracle-border rounded-lg p-4"
            >
              <div className="mb-2">
                <label className="text-oracle-text text-sm font-semibold">{field.name}</label>
                <p className="text-oracle-muted text-xs mt-0.5">{field.description}</p>
                {field.whyImportant && (
                  <p className="text-oracle-accent text-xs mt-1">
                    Impact: {field.whyImportant}
                  </p>
                )}
              </div>

              {field.type === 'categorical' && field.options?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {field.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleChange(field.name, opt)}
                      className={`
                        px-3 py-1 rounded text-xs border transition-colors
                        ${inputs[field.name] === opt
                          ? 'bg-oracle-accent border-oracle-accent text-white'
                          : 'bg-oracle-bg border-oracle-border text-oracle-muted hover:border-oracle-accent/50'}
                      `}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : field.type === 'boolean' ? (
                <div className="flex gap-3">
                  {['Yes', 'No'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleChange(field.name, opt === 'Yes')}
                      className={`
                        px-4 py-1.5 rounded text-xs border transition-colors
                        ${inputs[field.name] === (opt === 'Yes')
                          ? 'bg-oracle-accent border-oracle-accent text-white'
                          : 'bg-oracle-bg border-oracle-border text-oracle-muted hover:border-oracle-accent/50'}
                      `}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  type={field.type === 'numeric' || field.type === 'percentage' || field.type === 'rating' ? 'number' : 'text'}
                  value={inputs[field.name] || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  placeholder={field.placeholder || `Enter ${field.unit || 'value'}...`}
                  className="
                    w-full bg-oracle-bg border border-oracle-border rounded px-3 py-2
                    text-oracle-text placeholder-oracle-muted text-sm
                    focus:outline-none focus:border-oracle-accent transition-colors
                  "
                />
              )}
              {field.unit && (
                <p className="text-oracle-muted text-xs mt-1">Unit: {field.unit}</p>
              )}
            </motion.div>
          ))}
        </div>

        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onSkip}
            disabled={isLoading}
            className="
              px-4 py-2 border border-oracle-border text-oracle-muted rounded
              hover:border-oracle-text/30 text-sm transition-colors
              disabled:opacity-40
            "
          >
            Skip — Use AI Estimates
          </button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading}
            className="
              px-6 py-2 bg-oracle-accent text-white rounded font-semibold text-sm
              hover:bg-blue-500 transition-colors disabled:opacity-40
            "
          >
            {isLoading ? 'Running Model...' : 'Run Prediction →'}
          </motion.button>
        </div>
      </form>
    </motion.div>
  )
}
