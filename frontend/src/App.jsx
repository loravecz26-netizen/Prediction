import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import Home from './pages/Home'
import History from './pages/History'
import Compare from './pages/Compare'
import { useSavedModels } from './hooks/useSavedModels'

const queryClient = new QueryClient()

function Nav() {
  const { count } = useSavedModels()

  return (
    <nav className="border-b border-oracle-border bg-oracle-card/50 backdrop-blur sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-12 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2 text-oracle-text font-bold text-sm">
          <span className="text-oracle-accent">◈</span>
          ORACLE
        </NavLink>

        <div className="flex items-center gap-1">
          {[
            { to: '/', label: 'Predict' },
            { to: '/history', label: `History${count > 0 ? ` (${count})` : ''}` },
            { to: '/compare', label: 'Compare' },
          ].map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded text-xs transition-colors ${
                  isActive
                    ? 'bg-oracle-accent/10 text-oracle-accent'
                    : 'text-oracle-muted hover:text-oracle-text'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="min-h-screen bg-oracle-bg font-mono">
          <Nav />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/history" element={<History />} />
              <Route path="/compare" element={<Compare />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
