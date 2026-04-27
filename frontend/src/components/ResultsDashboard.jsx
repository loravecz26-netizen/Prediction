import { useState } from 'react'
import { motion } from 'framer-motion'
import { usePredictionStore } from '../store/predictionStore'
import { useRecalculate } from '../hooks/useRecalculate'
import { useSavedModels } from '../hooks/useSavedModels'
import HeroPrediction from './HeroPrediction'
import CandidateRanking from './CandidateRanking'
import BettingPanel from './BettingPanel'
import SliderPanel from './SliderPanel'
import ScenarioMatrix from './ScenarioMatrix'
import VariableScores from './VariableScores'
import ModelStats from './ModelStats'

const TABS = ['Overview', 'Betting', 'Variables', 'Scenarios']

export default function ResultsDashboard() {
  const { topic, architecture, modelResult } = usePredictionStore()
  const { activeResult, isRecalculating, recalculate, hasRecalculated } = useRecalculate()
  const { save } = useSavedModels()
  const [activeTab, setActiveTab] = useState('Overview')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    save()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!modelResult) return null

  const result = activeResult

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 gap-4">
        <div>
          <h2 className="text-lg font-bold text-oracle-text">Prediction Results</h2>
          <p className="text-oracle-muted text-xs mt-0.5 italic">"{topic}"</p>
        </div>
        <div className="flex gap-2">
          {hasRecalculated && (
            <span className="px-2 py-1 bg-oracle-yellow/10 border border-oracle-yellow/30 text-oracle-yellow text-xs rounded">
              Recalculated
            </span>
          )}
          <button
            onClick={handleSave}
            className={`
              px-3 py-1.5 border text-xs rounded transition-all
              ${saved
                ? 'border-oracle-green text-oracle-green bg-oracle-green/10'
                : 'border-oracle-border text-oracle-muted hover:border-oracle-accent/50 hover:text-oracle-text'}
            `}
          >
            {saved ? '✓ Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Hero prediction */}
      <HeroPrediction prediction={result?.prediction} topic={topic} />

      {/* Tabs */}
      <div className="flex gap-1 mb-4 border-b border-oracle-border">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              px-4 py-2 text-xs font-semibold border-b-2 transition-colors -mb-px
              ${activeTab === tab
                ? 'border-oracle-accent text-oracle-accent'
                : 'border-transparent text-oracle-muted hover:text-oracle-text'}
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {activeTab === 'Overview' && (
          <>
            <div className="lg:col-span-2">
              <CandidateRanking candidates={result?.candidates} />
              <ModelStats modelOutput={result?.modelOutput} architecture={architecture} />
              {result?.summary && (
                <div className="bg-oracle-card border border-oracle-border rounded-lg p-4 mb-4">
                  <p className="text-oracle-muted text-xs uppercase tracking-wider mb-2">Summary</p>
                  <p className="text-oracle-text text-sm leading-relaxed">{result.summary}</p>
                  {result.caveats?.length > 0 && (
                    <ul className="mt-3 space-y-1">
                      {result.caveats.map((c, i) => (
                        <li key={i} className="text-oracle-muted text-xs flex gap-2">
                          <span className="text-oracle-yellow">!</span>{c}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
            <div>
              <SliderPanel
                sliderVariables={result?.sliderVariables}
                onRecalculate={recalculate}
                isRecalculating={isRecalculating}
              />
            </div>
          </>
        )}

        {activeTab === 'Betting' && (
          <>
            <div className="lg:col-span-2">
              <BettingPanel bettingAnalysis={result?.bettingAnalysis} />
            </div>
            <div>
              <SliderPanel
                sliderVariables={result?.sliderVariables}
                onRecalculate={recalculate}
                isRecalculating={isRecalculating}
              />
            </div>
          </>
        )}

        {activeTab === 'Variables' && (
          <div className="lg:col-span-3">
            <VariableScores variableScores={result?.variableScores} />
          </div>
        )}

        {activeTab === 'Scenarios' && (
          <div className="lg:col-span-3">
            <ScenarioMatrix scenarioAnalysis={result?.scenarioAnalysis} />
          </div>
        )}
      </div>
    </motion.div>
  )
}
