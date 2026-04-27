import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

const COLORS = ['#0066ff', '#00ff88', '#ffd700', '#ff4466', '#a855f7', '#fb923c']

export default function CandidateRanking({ candidates }) {
  if (!candidates?.length) return null

  const sorted = [...candidates].sort((a, b) => b.probability - a.probability)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-oracle-card border border-oracle-border rounded-lg p-4 mb-4"
    >
      <h3 className="text-oracle-text font-semibold mb-4 text-sm uppercase tracking-wider">
        Probability Rankings
      </h3>

      {/* Bar chart */}
      <div className="h-40 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sorted} layout="vertical" margin={{ left: 0, right: 20 }}>
            <XAxis
              type="number"
              domain={[0, 100]}
              tick={{ fill: '#4a5568', fontSize: 10 }}
              tickFormatter={(v) => `${v}%`}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={100}
              tick={{ fill: '#e0e6f0', fontSize: 10 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0d1220',
                border: '1px solid #1a2840',
                borderRadius: '4px',
                fontSize: '12px',
              }}
              formatter={(v) => [`${v}%`, 'Probability']}
            />
            <Bar dataKey="probability" radius={[0, 3, 3, 0]}>
              {sorted.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed rows */}
      <div className="space-y-3">
        {sorted.map((candidate, i) => (
          <motion.div
            key={candidate.name}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="border border-oracle-border/50 rounded p-3"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: COLORS[i % COLORS.length] }}
                />
                <span className="text-oracle-text font-semibold text-sm">{candidate.name}</span>
                {i === 0 && (
                  <span className="text-oracle-yellow text-xs">★ Favorite</span>
                )}
              </div>
              <div className="text-right">
                <span className="text-oracle-text font-mono font-bold">
                  {candidate.probability.toFixed(1)}%
                </span>
                {candidate.odds && (
                  <span className="text-oracle-muted text-xs ml-2">{candidate.odds}</span>
                )}
              </div>
            </div>

            <div className="w-full bg-oracle-border/30 rounded-full h-1 mb-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${candidate.probability}%` }}
                transition={{ duration: 0.8, delay: i * 0.1 }}
                className="h-1 rounded-full"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
              />
            </div>

            <div className="flex gap-4 text-xs">
              {candidate.keyStrengths?.length > 0 && (
                <div>
                  <span className="text-oracle-green">Strengths: </span>
                  <span className="text-oracle-muted">{candidate.keyStrengths.slice(0, 2).join(', ')}</span>
                </div>
              )}
              {candidate.keyRisks?.length > 0 && (
                <div>
                  <span className="text-oracle-red">Risks: </span>
                  <span className="text-oracle-muted">{candidate.keyRisks.slice(0, 1).join(', ')}</span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
