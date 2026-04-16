function getScoreClass(score) {
  if (score >= 70) return 'score-high'
  if (score >= 45) return 'score-mid'
  return 'score-low'
}

function getBarClass(score) {
  if (score >= 70) return 'score-bar-high'
  if (score >= 45) return 'score-bar-mid'
  return 'score-bar-low'
}

// Highlight spec chips that are mentioned in the query
function isHighlighted(value, query) {
  if (!value || !query) return false
  const q = query.toLowerCase()
  const v = value.toString().toLowerCase()
  // check individual words in v against q
  return v.split(/[\s,/+]+/).some(w => w.length > 2 && q.includes(w))
}

export default function ProductCard({ product, rank, query }) {
  const scoreClass = getScoreClass(product.score)
  const barClass = getBarClass(product.score)

  const specs = [
    { label: product.thickness, key: 'thickness' },
    { label: product.color, key: 'color' },
    { label: product.edgeFinish, key: 'edge' },
    product.uvProtection && { label: 'UV Protected', key: 'uv' },
    product.energyEfficient && { label: 'Energy Efficient', key: 'energy' },
    { label: product.windRating !== 'N/A' ? `Wind: ${product.windRating}` : null, key: 'wind' },
  ].filter(s => s && s.label)

  const displayPrice = product.pricePerSqm
    ? `₹${product.pricePerSqm.toLocaleString('en-IN')}`
    : product.pricePerUnit
    ? `₹${product.pricePerUnit.toLocaleString('en-IN')}/unit`
    : 'On Request'

  const priceUnit = product.pricePerSqm ? 'per sqm' : product.pricePerUnit ? 'per unit' : ''

  return (
    <div className="product-card" id={`product-card-${product.id}`}>
      {/* Rank badge */}
      <div className="card-rank">#{rank}</div>

      {/* Score */}
      <div className="card-score-ring">
        <span className={`score-value ${scoreClass}`}>{product.score}%</span>
        <span className="score-label">match</span>
        <div className="score-bar-wrap">
          <div
            className={`score-bar-fill ${barClass}`}
            style={{ width: `${product.score}%` }}
          />
        </div>
      </div>

      <div className="card-body">
        <span className="card-category">{product.category}</span>
        <h2 className="card-name">{product.name}</h2>
        <p className="card-supplier">
          <span>🏭</span> {product.supplier}
        </p>

        {/* Specs as chips */}
        <div className="card-specs">
          {specs.map((spec) => (
            <span
              key={spec.key}
              className={`spec-chip ${isHighlighted(spec.label, query) ? 'highlighted' : ''}`}
            >
              {spec.label}
            </span>
          ))}
          {product.certification && (
            <span className="spec-chip" title={product.certification}>
              ✓ Certified
            </span>
          )}
        </div>

        <p className="card-description">{product.description}</p>

        {/* AI Explanation */}
        {product.explanation && (
          <div className="card-explanation">
            <span className="match-icon">✦</span>
            <span>{product.explanation}</span>
          </div>
        )}
      </div>

      <div className="card-footer">
        <div className="card-price">
          <span className="price-value">{displayPrice}</span>
          {priceUnit && <span className="price-unit">{priceUnit} · MOQ: {product.minOrderQty}</span>}
        </div>
        <button
          className="contact-btn"
          id={`contact-btn-${product.id}`}
          onClick={() => alert(`Contact ${product.supplier} for ${product.name}`)}
        >
          Contact Supplier →
        </button>
      </div>
    </div>
  )
}
