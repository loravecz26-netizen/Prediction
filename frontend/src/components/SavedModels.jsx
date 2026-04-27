import { motion } from 'framer-motion'

export default function SavedModels({ predictions, onLoad, onDelete }) {
  if (!predictions?.length) {
    return (
      <div className="text-center py-12 text-oracle-muted text-sm">
        No saved predictions yet. Run a prediction and click "Save" to store it.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {predictions.map((p, i) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="bg-oracle-card border border-oracle-border rounded-lg p-4 hover:border-oracle-accent/40 transition-colors"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-oracle-text text-sm font-semibold truncate">{p.topic}</p>
              <p className="text-oracle-muted text-xs mt-0.5">
                {p.modelResult?.prediction?.primary || 'No prediction'}
              </p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-oracle-accent text-xs">
                  {p.modelResult?.prediction?.confidence || 0}% confidence
                </span>
                <span className="text-oracle-muted text-xs">
                  {new Date(p.createdAt).toLocaleDateString()}
                </span>
                {p.architecture?.primaryModel && (
                  <span className="text-oracle-muted text-xs">
                    {p.architecture.primaryModel}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => onLoad(p.id)}
                className="
                  px-3 py-1.5 bg-oracle-accent/10 border border-oracle-accent/30
                  text-oracle-accent text-xs rounded hover:bg-oracle-accent/20 transition-colors
                "
              >
                Load
              </button>
              <button
                onClick={() => onDelete(p.id)}
                className="
                  px-2 py-1.5 text-oracle-muted text-xs hover:text-oracle-red transition-colors
                "
              >
                ✕
              </button>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
