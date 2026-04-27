import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useSavedModels } from '../hooks/useSavedModels'
import SavedModels from '../components/SavedModels'

export default function History() {
  const { predictions, load, remove } = useSavedModels()
  const navigate = useNavigate()

  const handleLoad = (id) => {
    load(id)
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-oracle-bg">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-xl font-bold text-oracle-text">Prediction History</h1>
              <p className="text-oracle-muted text-sm mt-1">
                {predictions.length} saved prediction{predictions.length !== 1 ? 's' : ''}
              </p>
            </div>
            <button
              onClick={() => navigate('/')}
              className="
                px-4 py-2 bg-oracle-accent text-white rounded text-sm
                hover:bg-blue-500 transition-colors
              "
            >
              + New Prediction
            </button>
          </div>

          <SavedModels
            predictions={predictions}
            onLoad={handleLoad}
            onDelete={remove}
          />
        </motion.div>
      </div>
    </div>
  )
}
