import { motion } from 'framer-motion'

export default function ModelStats({ modelOutput, architecture }) {
  if (!modelOutput && !architecture) return null

  const stats = [
    { label: 'Method', value: modelOutput?.method || architecture?.primaryModel || 'Ensemble' },
    { label: 'Sample Size', value: modelOutput?.sampleSize ? Number(modelOutput.sampleSize).toLocaleString() : architecture?.sampleSize || '100,000' },
    { label: 'R²', value: modelOutput?.rSquared != null ? modelOutput.rSquared.toFixed(3) : '—' },
    { label: 'Std Error', value: modelOutput?.standardError != null ? `±${modelOutput.standardError.toFixed(2)}%` : '—' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-oracle-card border border-oracle-border rounded-lg p-4 mb-4"
    >
      <h3 className="text-oracle-text font-semibold mb-3 text-sm uppercase tracking-wider">
        Model Statistics
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map(({ label, value }) => (
          <div key={label} className="bg-oracle-bg rounded p-2">
            <p className="text-oracle-muted text-xs mb-1">{label}</p>
            <p className="text-oracle-text text-sm font-mono font-semibold truncate">{value}</p>
          </div>
        ))}
      </div>

      {architecture?.keyFactors?.length > 0 && (
        <div className="mt-3">
          <p className="text-oracle-muted text-xs mb-2 uppercase tracking-wider">Key Factors</p>
          <div className="flex flex-wrap gap-2">
            {architecture.keyFactors.map((factor, i) => (
              <span
                key={i}
                className="px-2 py-0.5 bg-oracle-accent/10 border border-oracle-accent/30 text-oracle-accent text-xs rounded"
              >
                {factor}
              </span>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
