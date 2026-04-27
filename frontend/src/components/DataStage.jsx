import { motion } from 'framer-motion'
import StreamingText from './StreamingText'

export default function DataStage({ streamingText, dataFindings, architecture, isLoading }) {
  const autoFindVars = (architecture?.variables || []).filter(v => v.canAutoFind)
  const foundCount = Object.keys(dataFindings?.autoFoundData || {}).length

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-3xl mx-auto"
    >
      <div className="mb-6">
        <h2 className="text-lg font-bold text-oracle-accent mb-1">Agent 2 — Data Gatherer</h2>
        <p className="text-oracle-muted text-sm">
          Searching the web for {autoFindVars.length} variables...
        </p>
      </div>

      {/* Search progress bars */}
      {isLoading && (
        <div className="bg-oracle-card border border-oracle-border rounded-lg p-4 mb-4">
          <div className="flex items-center gap-3 mb-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              className="text-oracle-accent text-lg"
            >
              ◎
            </motion.div>
            <span className="text-oracle-text text-sm">Running parallel web searches...</span>
          </div>
          <div className="space-y-2">
            {autoFindVars.slice(0, 6).map((v, i) => (
              <motion.div
                key={v.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-2 text-xs"
              >
                <motion.div
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                  className="w-1.5 h-1.5 rounded-full bg-oracle-accent"
                />
                <span className="text-oracle-muted">{v.searchQuery || v.name}</span>
              </motion.div>
            ))}
            {autoFindVars.length > 6 && (
              <p className="text-oracle-muted text-xs">+{autoFindVars.length - 6} more...</p>
            )}
          </div>
        </div>
      )}

      {/* Streaming AI output */}
      <div className="bg-oracle-card border border-oracle-border rounded-lg p-4 mb-4 max-h-48 overflow-y-auto">
        <StreamingText text={streamingText} showCursor={isLoading} />
      </div>

      {/* Results summary */}
      {dataFindings && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-oracle-card border border-oracle-border rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-oracle-green">{foundCount}</p>
              <p className="text-oracle-muted text-xs">Variables Found</p>
            </div>
            <div className="bg-oracle-card border border-oracle-border rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-oracle-yellow">
                {dataFindings.needsFromUser?.length || 0}
              </p>
              <p className="text-oracle-muted text-xs">Need Your Input</p>
            </div>
            <div className="bg-oracle-card border border-oracle-border rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-oracle-accent">
                {dataFindings.modelReadiness || 0}%
              </p>
              <p className="text-oracle-muted text-xs">Model Readiness</p>
            </div>
          </div>

          {(dataFindings.insights || []).length > 0 && (
            <div className="bg-oracle-card border border-oracle-border rounded-lg p-3">
              <p className="text-oracle-muted text-xs mb-2 uppercase tracking-wider">Early Insights</p>
              <ul className="space-y-1">
                {dataFindings.insights.map((insight, i) => (
                  <li key={i} className="text-oracle-text text-xs flex gap-2">
                    <span className="text-oracle-green">›</span>
                    {insight}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  )
}
