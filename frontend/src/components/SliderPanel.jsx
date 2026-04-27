import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

const IMPACT_COLORS = {
  high: 'text-oracle-green',
  medium: 'text-oracle-yellow',
  low: 'text-oracle-muted',
}

export default function SliderPanel({ sliderVariables, onRecalculate, isRecalculating }) {
  const [values, setValues] = useState({})
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    if (!sliderVariables) return
    const initial = {}
    sliderVariables.forEach(s => { initial[s.name] = s.currentValue })
    setValues(initial)
    setHasChanges(false)
  }, [sliderVariables])

  if (!sliderVariables?.length) return null

  const handleChange = (name, value) => {
    setValues(prev => ({ ...prev, [name]: parseFloat(value) }))
    setHasChanges(true)
  }

  const handleReset = () => {
    const reset = {}
    sliderVariables.forEach(s => { reset[s.name] = s.currentValue })
    setValues(reset)
    setHasChanges(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-oracle-card border border-oracle-border rounded-lg p-4 mb-4"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-oracle-text font-semibold text-sm uppercase tracking-wider">
          Adjust Variables
        </h3>
        {hasChanges && (
          <button
            onClick={handleReset}
            className="text-oracle-muted text-xs hover:text-oracle-text transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      <div className="space-y-4 mb-4">
        {sliderVariables.map((slider) => {
          const current = values[slider.name] ?? slider.currentValue
          const pct = ((current - slider.min) / (slider.max - slider.min)) * 100

          return (
            <div key={slider.name}>
              <div className="flex items-center justify-between mb-1">
                <div>
                  <span className="text-oracle-text text-xs font-semibold">{slider.name}</span>
                  {slider.impact && (
                    <span className={`text-xs ml-2 ${IMPACT_COLORS[slider.impact] || IMPACT_COLORS.low}`}>
                      {slider.impact} impact
                    </span>
                  )}
                </div>
                <span className="text-oracle-accent font-mono text-sm font-bold">
                  {current}
                </span>
              </div>
              {slider.description && (
                <p className="text-oracle-muted text-xs mb-1">{slider.description}</p>
              )}
              <div className="relative">
                <input
                  type="range"
                  min={slider.min}
                  max={slider.max}
                  step={(slider.max - slider.min) / 100}
                  value={current}
                  onChange={(e) => handleChange(slider.name, e.target.value)}
                  className="w-full h-1 appearance-none rounded-full cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #0066ff ${pct}%, #1a2840 ${pct}%)`,
                  }}
                />
              </div>
              <div className="flex justify-between text-oracle-muted text-xs mt-0.5">
                <span>{slider.min}</span>
                <span>{slider.max}</span>
              </div>
            </div>
          )
        })}
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onRecalculate(values)}
        disabled={!hasChanges || isRecalculating}
        className="
          w-full py-2.5 bg-oracle-accent text-white rounded font-semibold text-sm
          disabled:opacity-40 disabled:cursor-not-allowed
          hover:bg-blue-500 transition-colors
        "
      >
        {isRecalculating ? (
          <span className="flex items-center justify-center gap-2">
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
              ◈
            </motion.span>
            Recalculating...
          </span>
        ) : (
          'Recalculate with New Values →'
        )}
      </motion.button>
    </motion.div>
  )
}
