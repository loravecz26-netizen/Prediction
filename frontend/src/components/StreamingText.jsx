import { motion } from 'framer-motion'

export default function StreamingText({ text, className = '', showCursor = true }) {
  if (!text) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`font-mono text-sm leading-relaxed ${className}`}
    >
      <pre className="whitespace-pre-wrap break-words text-oracle-text/80">
        {text}
        {showCursor && (
          <motion.span
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.7, repeat: Infinity }}
            className="inline-block w-2 h-4 bg-oracle-accent ml-0.5 align-middle"
          />
        )}
      </pre>
    </motion.div>
  )
}
