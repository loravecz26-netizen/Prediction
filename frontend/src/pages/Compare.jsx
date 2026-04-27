import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useSavedModels } from '../hooks/useSavedModels'
import { callClaude } from '../lib/claude'
import { extractJSON } from '../lib/parseJSON'

export default function Compare() {
  const { predictions } = useSavedModels()
  const navigate = useNavigate()
  const [selectedA, setSelectedA] = useState('')
  const [selectedB, setSelectedB] = useState('')
  const [comparison, setComparison] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const predA = predictions.find(p => p.id === selectedA)
  const predB = predictions.find(p => p.id === selectedB)

  const runComparison = async () => {
    if (!predA || !predB) return
    setIsLoading(true)
    setError(null)
    setComparison(null)

    try {
      const system = `You are a quantitative analyst comparing two prediction models side by side.
Identify key differences, which model has higher certainty, and combined betting strategy.
ALWAYS return valid JSON inside a triple-backtick json block.`

      const prompt = `Compare these two predictions:

PREDICTION A: "${predA.topic}"
Primary: ${predA.modelResult?.prediction?.primary}
Confidence: ${predA.modelResult?.prediction?.confidence}%
Top candidates: ${predA.modelResult?.candidates?.slice(0, 3).map(c => `${c.name}: ${c.probability}%`).join(', ')}
Betting: ${predA.modelResult?.bettingAnalysis?.recommendation}

PREDICTION B: "${predB.topic}"
Primary: ${predB.modelResult?.prediction?.primary}
Confidence: ${predB.modelResult?.prediction?.confidence}%
Top candidates: ${predB.modelResult?.candidates?.slice(0, 3).map(c => `${c.name}: ${c.probability}%`).join(', ')}
Betting: ${predB.modelResult?.bettingAnalysis?.recommendation}

Return JSON:
\`\`\`json
{
  "differentiators": ["key factor 1 that differs", "factor 2"],
  "higherCertainty": "A or B — which has higher confidence and why",
  "correlations": ["any correlations between these predictions"],
  "combinedStrategy": "Optimal combined betting approach across both",
  "parlayOpportunity": "Is there a parlay opportunity? Explain",
  "riskComparison": "How the risk profiles compare",
  "summary": "2-3 sentence synthesis"
}
\`\`\``

      const text = await callClaude({ system, messages: [{ role: 'user', content: prompt }] })
      const result = extractJSON(text)
      setComparison(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-oracle-bg">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-xl font-bold text-oracle-text">Compare Predictions</h1>
              <p className="text-oracle-muted text-sm mt-1">Side-by-side model analysis</p>
            </div>
            <button
              onClick={() => navigate('/')}
              className="text-oracle-muted text-sm hover:text-oracle-text transition-colors"
            >
              ← Back
            </button>
          </div>

          {predictions.length < 2 ? (
            <div className="text-center py-16 text-oracle-muted">
              <p className="text-4xl mb-4">◈</p>
              <p className="text-sm">You need at least 2 saved predictions to compare.</p>
              <button
                onClick={() => navigate('/')}
                className="mt-4 px-4 py-2 bg-oracle-accent text-white rounded text-sm hover:bg-blue-500 transition-colors"
              >
                Create Predictions
              </button>
            </div>
          ) : (
            <>
              {/* Selection */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {[{ label: 'Prediction A', value: selectedA, set: setSelectedA, other: selectedB },
                  { label: 'Prediction B', value: selectedB, set: setSelectedB, other: selectedA }
                ].map(({ label, value, set, other }) => (
                  <div key={label}>
                    <p className="text-oracle-muted text-xs mb-2 uppercase tracking-wider">{label}</p>
                    <select
                      value={value}
                      onChange={(e) => set(e.target.value)}
                      className="
                        w-full bg-oracle-card border border-oracle-border rounded px-3 py-2
                        text-oracle-text text-sm focus:outline-none focus:border-oracle-accent
                      "
                    >
                      <option value="">Select a prediction...</option>
                      {predictions
                        .filter(p => p.id !== other)
                        .map(p => (
                          <option key={p.id} value={p.id}>
                            {p.topic.slice(0, 50)}{p.topic.length > 50 ? '...' : ''}
                          </option>
                        ))}
                    </select>
                  </div>
                ))}
              </div>

              {/* Side-by-side preview */}
              {predA && predB && (
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[predA, predB].map((pred, i) => (
                    <div key={i} className="bg-oracle-card border border-oracle-border rounded-lg p-4">
                      <p className="text-oracle-muted text-xs mb-1">{i === 0 ? 'A' : 'B'}</p>
                      <p className="text-oracle-text text-sm font-semibold">{pred.topic}</p>
                      <p className="text-oracle-accent text-xs mt-1">
                        {pred.modelResult?.prediction?.primary}
                      </p>
                      <p className="text-oracle-muted text-xs mt-1">
                        {pred.modelResult?.prediction?.confidence}% confidence
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-center mb-6">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={runComparison}
                  disabled={!selectedA || !selectedB || isLoading}
                  className="
                    px-8 py-2.5 bg-oracle-accent text-white rounded-lg font-semibold text-sm
                    disabled:opacity-40 hover:bg-blue-500 transition-colors
                  "
                >
                  {isLoading ? 'Analyzing...' : 'Compare with AI →'}
                </motion.button>
              </div>

              {error && (
                <p className="text-oracle-red text-sm text-center mb-4">{error}</p>
              )}

              {/* Comparison results */}
              {comparison && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="bg-oracle-card border border-oracle-border rounded-lg p-4">
                    <p className="text-oracle-muted text-xs mb-2 uppercase tracking-wider">Summary</p>
                    <p className="text-oracle-text text-sm">{comparison.summary}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-oracle-card border border-oracle-border rounded-lg p-4">
                      <p className="text-oracle-muted text-xs mb-2 uppercase tracking-wider">Higher Certainty</p>
                      <p className="text-oracle-text text-sm">{comparison.higherCertainty}</p>
                    </div>
                    <div className="bg-oracle-card border border-oracle-border rounded-lg p-4">
                      <p className="text-oracle-muted text-xs mb-2 uppercase tracking-wider">Parlay Opportunity</p>
                      <p className="text-oracle-text text-sm">{comparison.parlayOpportunity}</p>
                    </div>
                  </div>

                  {comparison.combinedStrategy && (
                    <div className="bg-oracle-card border border-oracle-green/30 rounded-lg p-4">
                      <p className="text-oracle-muted text-xs mb-2 uppercase tracking-wider">Combined Strategy</p>
                      <p className="text-oracle-text text-sm">{comparison.combinedStrategy}</p>
                    </div>
                  )}

                  {comparison.differentiators?.length > 0 && (
                    <div className="bg-oracle-card border border-oracle-border rounded-lg p-4">
                      <p className="text-oracle-muted text-xs mb-2 uppercase tracking-wider">Key Differentiators</p>
                      <ul className="space-y-1">
                        {comparison.differentiators.map((d, i) => (
                          <li key={i} className="text-oracle-text text-xs flex gap-2">
                            <span className="text-oracle-accent">›</span>{d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  )
}
