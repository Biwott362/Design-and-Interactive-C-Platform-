import features from '../data/features'
import './FeaturesSection.css'

function FeaturesSection() {
  return (
    <section id="features" className="section section--alt" aria-labelledby="features-title">
      <div className="container">
        <div className="section__header">
          <p className="eyebrow">How CodeAble helps</p>
          <h2 id="features-title">Learn by seeing, tracing and practising</h2>
        </div>
        <ul className="feature-list">
          {features.map((feature, index) => (
            <li key={feature.title} className="feature">
              <span className="feature__number" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default FeaturesSection
