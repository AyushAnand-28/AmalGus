import { useState } from 'react'

const CATEGORIES = [
  'All', 'Float Glass', 'Tempered Glass', 'Laminated Glass',
  'Insulated Glass', 'Mirror', 'Decorative Glass', 'Hardware', 'Window System',
]

const SUGGESTIONS = [
  '6mm tempered glass for office cabin partitions, clear, polished edges',
  'Laminated safety glass for balcony railing, 8–10mm, UV protected, high wind',
  'Budget-friendly 4mm float glass for residential windows, large quantity',
  'Insulated glass units for energy-efficient windows, 5+12+5 configuration',
  'Frosted glass for bathroom partition with privacy',
  'Decorative back-painted glass for kitchen splashback',
]

export default function SearchPanel({ onSearch, loading }) {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState({
    category: 'All',
    maxPrice: '',
    minThickness: '',
    maxThickness: '',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (query.trim().length < 5) return
    onSearch(query.trim(), {
      category: filters.category,
      maxPrice: filters.maxPrice ? Number(filters.maxPrice) : null,
      minThickness: filters.minThickness ? Number(filters.minThickness) : null,
      maxThickness: filters.maxThickness ? Number(filters.maxThickness) : null,
    })
  }

  const useSuggestion = (s) => {
    setQuery(s)
  }

  return (
    <form className="search-panel" onSubmit={handleSubmit}>
      <p className="search-panel-title">
        <span>🔍</span> Describe what you need
      </p>

      <div className="search-textarea-wrap">
        <textarea
          id="query-input"
          className="search-textarea"
          placeholder="e.g. I need 6mm tempered glass for office cabin partitions, clear, size around 2m x 1.2m, with polished edges..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          rows={3}
        />
      </div>

      <div className="query-suggestions">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            className="suggestion-chip"
            onClick={() => useSuggestion(s)}
          >
            {s.length > 55 ? s.slice(0, 52) + '…' : s}
          </button>
        ))}
      </div>

      <div className="filters-row">
        <div className="filter-group">
          <label className="filter-label" htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            className="filter-select"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          >
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="filter-max-price">Max Price (₹/sqm)</label>
          <input
            id="filter-max-price"
            type="number"
            className="filter-input"
            placeholder="e.g. 3000"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            min={0}
          />
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="filter-min-thick">Min Thickness (mm)</label>
          <input
            id="filter-min-thick"
            type="number"
            className="filter-input"
            placeholder="e.g. 4"
            value={filters.minThickness}
            onChange={(e) => setFilters({ ...filters, minThickness: e.target.value })}
            min={0}
          />
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="filter-max-thick">Max Thickness (mm)</label>
          <input
            id="filter-max-thick"
            type="number"
            className="filter-input"
            placeholder="e.g. 15"
            value={filters.maxThickness}
            onChange={(e) => setFilters({ ...filters, maxThickness: e.target.value })}
            min={0}
          />
        </div>
      </div>

      <button
        id="find-matches-btn"
        type="submit"
        className="search-btn"
        disabled={loading || query.trim().length < 5}
      >
        {loading ? (
          <>
            <span className="btn-spinner" />
            Analyzing your requirement…
          </>
        ) : (
          <>
            <span>✦</span>
            Find Best Matches
          </>
        )}
      </button>
    </form>
  )
}
