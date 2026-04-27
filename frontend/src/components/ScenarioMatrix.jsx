import { motion } from 'framer-motion'

const PROB_COLOR = (p) => {
  if (p >= 50) return 'border-oracle-green/40 bg-oracle-green/5'
  if (p >= 25) return 'border-oracle-accent/40 bg-oracle-accent/5'
  return 'border-oracle-border bg-oracle-bg'
}

export default function ScenarioMatrix({ scenarioAnalysis }) {
  if (!scenarioAnalysis?.length) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-oracle-card border border-oracle-border rounded-lg p-4 mb-4"
    >
      <h3 className="text-oracle-text font-semibold mb-4 text-sm uppercase tracking-wider">
        Scenario Analysis
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {scenarioAnalysis.map((scenario, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className={`rounded-lg p-3 border ${PROB_COLOR(scenario.probability)}`}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-oracle-text text-xs font-semibold">{scenario.scenario}</span>
              <span className="text-oracle-accent font-mono font-bold text-sm ml-2 flex-shrink-0">
                {scenario.probability}%
              </span>
            </div>
            <p className="text-oracle-text text-xs mb-1">{scenario.outcome}</p>
            {scenario.impact && (
              <p className="text-oracle-muted text-xs italic">{scenario.impact}</p>
            )}
            <div className="w-full bg-oracle-border/30 rounded-full h-0.5 mt-2">
              <div
                className="h-0.5 rounded-full bg-oracle-accent"
                style={{ width: `${scenario.probability}%` }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
