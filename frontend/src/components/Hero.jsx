import CodePreview from './CodePreview'
import './Hero.css'

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__text">
          <p className="eyebrow">Interactive C++ learning for beginners</p>
          <h1 id="hero-title">
            See how C++ code <span className="highlight">really works</span>
          </h1>
          <p className="hero__lead">
            CodeAble helps you understand fundamental programming concepts through clear
            explanations, visual simulations and guided, line-by-line code tracing.
          </p>
          <div className="hero__actions">
            <a href="#modules" className="button button--primary">
              Explore the modules
            </a>
            <a href="#features" className="button button--secondary">
              How it works
            </a>
          </div>
        </div>
        <CodePreview />
      </div>
    </section>
  )
}

export default Hero
