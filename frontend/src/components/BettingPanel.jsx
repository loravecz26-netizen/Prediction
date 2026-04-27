import { motion } from 'framer-motion'
import { formatKelly, formatEV } from '../lib/formatOdds'

const VALUE_COLORS = {
  'Excellent': 'text-oracle-green border-oracle-green/30 bg-oracle-green/10',
  'Good': 'text-oracle-accent border-oracle-accent/30 bg-oracle-accent/10',
  'Fair': 'text-oracle-yellow border-oracle-yellow/30 bg-oracle-yellow/10',
  'Poor': 'text-oracle-red border-oracle-red/30 bg-oracle-red/10',
}

export default function BettingPanel({ bettingAnalysis }) {
  if (!bettingAnalysis) return null

  const {
    recommendation,
    valueRating,
    expectedValue,
    kellyFraction,
    parlayOpportunities,
    linesToWatch,
  } = bettingAnalysis

  const valueClass = VALUE_COLORS[valueRating] || VALUE_COLORS['Fair']

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-oracle-card border border-oracle-border rounded-lg p-4 mb-4"
    >
      <h3 className="text-oracle-text font-semibold mb-4 text-sm uppercase tracking-wider">
        Betting Intelligence
      </h3>

      {/* Primary recommendation */}
      <div className="bg-oracle-bg rounded-lg p-3 mb-4 border border-oracle-border/50">
        <p className="text-oracle-muted text-xs mb-1">Recommendation</p>
        <p className="text-oracle-text text-sm">{recommendation}</p>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className={`rounded p-2 border text-center ${valueClass}`}>
          <p className="text-xs opacity-70 mb-1">Value Rating</p>
          <p className="font-bold text-sm">{valueRating}</p>
        </div>
        <div className="rounded p-2 border border-oracle-border bg-oracle-bg text-center">
          <p className="text-oracle-muted text-xs mb-1">Expected Value</p>
          <p className={`font-bold font-mono text-sm ${
            expectedValue > 0 ? 'text-oracle-green' : 'text-oracle-red'
          }`}>
            {formatEV(expectedValue || 0)}
          </p>
        </div>
        <div className="rounded p-2 border border-oracle-border bg-oracle-bg text-center">
          <p className="text-oracle-muted text-xs mb-1">Kelly Bet</p>
          <p className="font-bold font-mono text-sm text-oracle-accent">
            {formatKelly(kellyFraction || 0)}
          </p>
        </div>
      </div>

      {/* Parlay opportunities */}
      {parlayOpportunities?.length > 0 && (
        <div className="mb-3">
          <p className="text-oracle-muted text-xs mb-2 uppercase tracking-wider">
            Parlay Opportunities
          </p>
          <ul className="space-y-1">
            {parlayOpportunities.map((p, i) => (
              <li key={i} className="text-oracle-text text-xs flex gap-2">
                <span className="text-oracle-green">+</span>{p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Lines to watch */}
      {linesToWatch?.length > 0 && (
        <div>
          <p className="text-oracle-muted text-xs mb-2 uppercase tracking-wider">
            Lines to Watch
          </p>
          <ul className="space-y-1">
            {linesToWatch.map((l, i) => (
              <li key={i} className="text-oracle-muted text-xs flex gap-2">
                <span className="text-oracle-yellow">→</span>{l}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-oracle-muted/50 text-xs mt-4 italic">
        Always use quarter-Kelly sizing. Never risk more than 2% of bankroll on any single bet.
      </p>
    </motion.div>
  )
}
