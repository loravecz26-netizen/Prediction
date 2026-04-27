import { motion } from 'framer-motion'

const CONFIDENCE_COLOR = (n) => {
  if (n >= 75) return 'text-oracle-green'
  if (n >= 55) return 'text-oracle-yellow'
  return 'text-oracle-red'
}

export default function HeroPrediction({ prediction, topic }) {
  if (!prediction) return null

  const { primary, confidence, confidenceLabel, range } = prediction

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-oracle-card border border-oracle-border rounded-lg p-6 mb-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-oracle-muted text-xs uppercase tracking-wider mb-1">Prediction</p>
          <h2 className="text-xl font-bold text-oracle-text leading-tight">{primary}</h2>
          {topic && (
            <p className="text-oracle-muted text-xs mt-1 italic">"{topic}"</p>
          )}
          {range && (
            <p className="text-oracle-muted text-sm mt-2">{range}</p>
          )}
        </div>

        <div className="text-right flex-shrink-0">
          <p className="text-oracle-muted text-xs uppercase tracking-wider mb-1">Confidence</p>
          <div className="flex items-end gap-1 justify-end">
            <span className={`text-4xl font-bold font-mono ${CONFIDENCE_COLOR(confidence)}`}>
              {confidence}
            </span>
            <span className={`text-lg mb-1 ${CONFIDENCE_COLOR(confidence)}`}>%</span>
          </div>
          <p className={`text-xs ${CONFIDENCE_COLOR(confidence)}`}>{confidenceLabel}</p>
        </div>
      </div>

      {/* Confidence bar */}
      <div className="mt-4">
        <div className="w-full bg-oracle-border/30 rounded-full h-1.5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${confidence}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-1.5 rounded-full ${
              confidence >= 75 ? 'bg-oracle-green' :
              confidence >= 55 ? 'bg-oracle-yellow' : 'bg-oracle-red'
            }`}
          />
        </div>
      </div>
    </motion.div>
  )
}
