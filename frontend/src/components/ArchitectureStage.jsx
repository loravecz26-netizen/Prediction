import { motion } from 'framer-motion'
import StreamingText from './StreamingText'

export default function ArchitectureStage({ streamingText, architecture, isLoading }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-3xl mx-auto"
    >
      <div className="mb-6">
        <h2 className="text-lg font-bold text-oracle-accent mb-1">Agent 1 — Architect</h2>
        <p className="text-oracle-muted text-sm">Designing prediction model architecture...</p>
      </div>

      {/* Live streaming output */}
      <div className="bg-oracle-card border border-oracle-border rounded-lg p-4 mb-6 max-h-64 overflow-y-auto">
        <StreamingText text={streamingText} showCursor={isLoading} />
      </div>

      {/* Architecture summary when done */}
      {architecture && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="bg-oracle-card border border-oracle-green/30 rounded-lg p-4">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h3 className="font-bold text-oracle-text">{architecture.title}</h3>
                <p className="text-oracle-muted text-sm mt-1">{architecture.description}</p>
              </div>
              <span className="px-2 py-1 bg-oracle-accent/20 text-oracle-accent text-xs rounded whitespace-nowrap">
                {architecture.primaryModel}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="bg-oracle-bg rounded p-2">
                <span className="text-oracle-muted text-xs">Category</span>
                <p className="text-oracle-text text-sm capitalize">{architecture.category}</p>
              </div>
              <div className="bg-oracle-bg rounded p-2">
                <span className="text-oracle-muted text-xs">Complexity</span>
                <p className="text-oracle-text text-sm capitalize">{architecture.complexity}</p>
              </div>
            </div>

            <div>
              <p className="text-oracle-muted text-xs mb-2 uppercase tracking-wider">
                Variables ({architecture.variables?.length || 0})
              </p>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {(architecture.variables || []).map((v) => (
                  <div key={v.name} className="flex items-center gap-2 text-xs">
                    <div
                      className="w-full bg-oracle-border/30 rounded-full h-1"
                      style={{ maxWidth: '80px' }}
                    >
                      <div
                        className="bg-oracle-accent h-1 rounded-full"
                        style={{ width: `${(v.weight || 0) * 100}%` }}
                      />
                    </div>
                    <span className="text-oracle-text flex-1">{v.name}</span>
                    <span className="text-oracle-muted">{((v.weight || 0) * 100).toFixed(0)}%</span>
                    {v.canAutoFind && (
                      <span className="text-oracle-green text-xs">auto</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
