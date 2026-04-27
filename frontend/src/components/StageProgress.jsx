import { motion } from 'framer-motion'
import { STAGE_ORDER, STAGE_LABELS, STAGES } from '../lib/constants'

const STAGE_ICONS = {
  [STAGES.INPUT]: '⬡',
  [STAGES.ARCHITECTURE]: '◈',
  [STAGES.DATA]: '◎',
  [STAGES.USER_INPUT]: '◇',
  [STAGES.MODELING]: '◆',
  [STAGES.RESULTS]: '★',
}

export default function StageProgress({ currentStage }) {
  const currentIndex = STAGE_ORDER.indexOf(currentStage)

  return (
    <div className="flex items-center gap-1 py-3 overflow-x-auto">
      {STAGE_ORDER.map((stage, i) => {
        const isDone = i < currentIndex
        const isActive = i === currentIndex
        const isPending = i > currentIndex

        return (
          <div key={stage} className="flex items-center">
            <div className="flex flex-col items-center gap-1 min-w-[60px]">
              <motion.div
                animate={isActive ? { scale: [1, 1.15, 1] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
                className={`
                  w-8 h-8 rounded flex items-center justify-center text-sm font-bold border
                  ${isDone ? 'bg-oracle-green/20 border-oracle-green text-oracle-green' : ''}
                  ${isActive ? 'bg-oracle-accent/20 border-oracle-accent text-oracle-accent' : ''}
                  ${isPending ? 'bg-oracle-card border-oracle-border text-oracle-muted' : ''}
                `}
              >
                {isDone ? '✓' : STAGE_ICONS[stage]}
              </motion.div>
              <span className={`
                text-xs text-center leading-tight
                ${isDone ? 'text-oracle-green' : ''}
                ${isActive ? 'text-oracle-accent' : ''}
                ${isPending ? 'text-oracle-muted' : ''}
              `}>
                {STAGE_LABELS[stage]}
              </span>
            </div>
            {i < STAGE_ORDER.length - 1 && (
              <div className={`
                h-px w-6 mx-1 mb-5
                ${i < currentIndex ? 'bg-oracle-green' : 'bg-oracle-border'}
              `} />
            )}
          </div>
        )
      })}
    </div>
  )
}
