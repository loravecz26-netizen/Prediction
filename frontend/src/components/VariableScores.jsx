import { motion } from 'framer-motion'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip
} from 'recharts'

const IMPACT_COLOR = {
  high: '#00ff88',
  medium: '#ffd700',
  low: '#4a5568',
}

export default function VariableScores({ variableScores }) {
  if (!variableScores?.length) return null

  const top8 = [...variableScores]
    .sort((a, b) => (b.weight || 0) - (a.weight || 0))
    .slice(0, 8)

  const radarData = top8.map(v => ({
    subject: v.name.length > 12 ? v.name.slice(0, 12) + '…' : v.name,
    score: v.score || 0,
  }))

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-oracle-card border border-oracle-border rounded-lg p-4 mb-4"
    >
      <h3 className="text-oracle-text font-semibold mb-4 text-sm uppercase tracking-wider">
        Variable Impact Analysis
      </h3>

      {/* Radar chart */}
      <div className="h-56 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={radarData}>
            <PolarGrid stroke="#1a2840" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: '#4a5568', fontSize: 9 }}
            />
            <Radar
              dataKey="score"
              stroke="#0066ff"
              fill="#0066ff"
              fillOpacity={0.15}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0d1220',
                border: '1px solid #1a2840',
                fontSize: '11px',
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Variable list */}
      <div className="space-y-2">
        {variableScores
          .sort((a, b) => (b.weight || 0) - (a.weight || 0))
          .map((v, i) => (
            <motion.div
              key={v.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-start gap-3 text-xs"
            >
              <div className="flex-shrink-0 w-12 text-right">
                <span className="font-mono text-oracle-text font-bold">{v.score || 0}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: IMPACT_COLOR[v.impact] || IMPACT_COLOR.low }}
                  />
                  <span className="text-oracle-text font-semibold">{v.name}</span>
                  <span className="text-oracle-muted">({((v.weight || 0) * 100).toFixed(0)}%)</span>
                </div>
                {v.explanation && (
                  <p className="text-oracle-muted leading-snug">{v.explanation}</p>
                )}
              </div>
              <div className="w-16 flex-shrink-0">
                <div className="w-full bg-oracle-border/30 rounded h-1">
                  <div
                    className="h-1 rounded"
                    style={{
                      width: `${v.score || 0}%`,
                      backgroundColor: IMPACT_COLOR[v.impact] || IMPACT_COLOR.low,
                    }}
                  />
                </div>
              </div>
            </motion.div>
          ))
        }
      </div>
    </motion.div>
  )
}
