export default function HeroSection() {
  return (
    <section className="hero">
      <div className="hero-eyebrow">
        <span>✦</span>
        <span>Smart Product Discovery</span>
      </div>
      <h1 className="hero-title">
        Find the Perfect Glass,{' '}
        <span className="highlight">Instantly</span>
      </h1>
      <p className="hero-subtitle">
        Describe your requirement in plain language — our AI matches you with the
        right glass products, suppliers, and specifications from across the AmalGus marketplace.
      </p>
      <div className="hero-stats">
        <div className="hero-stat">
          <div className="hero-stat-value">15+</div>
          <div className="hero-stat-label">Products</div>
        </div>
        <div className="hero-stat">
          <div className="hero-stat-value">8+</div>
          <div className="hero-stat-label">Suppliers</div>
        </div>
        <div className="hero-stat">
          <div className="hero-stat-value">AI</div>
          <div className="hero-stat-label">Matching</div>
        </div>
        <div className="hero-stat">
          <div className="hero-stat-value">B2B/B2C</div>
          <div className="hero-stat-label">Platform</div>
        </div>
      </div>
    </section>
  )
}
