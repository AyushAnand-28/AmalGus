import { useState, useCallback } from 'react'
import SearchPanel from './components/SearchPanel'
import ResultsGrid from './components/ResultsGrid'
import Header from './components/Header'
import HeroSection from './components/HeroSection'
import './App.css'

function App() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searched, setSearched] = useState(false)
  const [matchMethod, setMatchMethod] = useState(null)
  const [lastQuery, setLastQuery] = useState('')

  const handleSearch = useCallback(async (query, filters) => {
    setLoading(true)
    setError(null)
    setSearched(true)
    setLastQuery(query)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, filters }),
      })

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.error || 'Failed to fetch results')
      }

      const data = await response.json()
      setResults(data.results || [])
      setMatchMethod(data.method)
    } catch (err) {
      setError(err.message)
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <div className="app">
      <Header />
      {!searched && <HeroSection />}
      <main className={`main-content ${searched ? 'main-searched' : ''}`}>
        <SearchPanel onSearch={handleSearch} loading={loading} />
        {error && (
          <div className="error-banner">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}
        {searched && !loading && (
          <ResultsGrid
            results={results}
            query={lastQuery}
            method={matchMethod}
          />
        )}
      </main>
      <footer className="footer">
        <p>© 2025 AmalGus Marketplace · Connecting the Glass Industry</p>
      </footer>
    </div>
  )
}

export default App
