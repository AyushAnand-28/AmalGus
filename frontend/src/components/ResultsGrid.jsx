import ProductCard from './ProductCard'

function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton" style={{ height: 20, width: '40%', marginBottom: '0.75rem' }} />
      <div className="skeleton" style={{ height: 26, width: '80%', marginBottom: '0.5rem' }} />
      <div className="skeleton" style={{ height: 14, width: '55%', marginBottom: '1rem' }} />
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1rem' }}>
        {[70, 90, 75].map((w, i) => (
          <div key={i} className="skeleton" style={{ height: 24, width: w }} />
        ))}
      </div>
      <div className="skeleton" style={{ height: 60, marginBottom: '1rem', borderRadius: 10 }} />
      <div className="skeleton" style={{ height: 40, borderRadius: 10 }} />
    </div>
  )
}

export default function ResultsGrid({ results, query, method, loading }) {
  if (loading) {
    return (
      <div>
        <div className="results-header">
          <p className="results-title">Finding best matches…</p>
        </div>
        <div className="results-grid">
          {[1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    )
  }

  if (!results || results.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🔍</div>
        <h3>No matching products found</h3>
        <p>Try adjusting your query or removing filters to broaden the search.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="results-header">
        <p className="results-title">
          Found <strong>{results.length} matches</strong> for "{query.length > 60 ? query.slice(0, 57) + '…' : query}"
        </p>
        <span className={`method-badge ${method === 'fallback' ? 'method-fallback' : 'method-ai'}`}>
          {method === 'embedding' ? '🧠 Embedding Match' : method === 'ai' ? '🤖 AI Matched' : '⚡ Smart Match'}
        </span>
      </div>
      <div className="results-grid">
        {results.map((product, index) => (
          <ProductCard key={product.id} product={product} rank={index + 1} query={query} />
        ))}
      </div>
    </div>
  )
}
