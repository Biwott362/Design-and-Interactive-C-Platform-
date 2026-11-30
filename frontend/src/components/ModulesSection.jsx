import modules from '../data/modules'
import ModuleCard from './ModuleCard'

function ModulesSection() {
  return (
    <section id="modules" className="section" aria-labelledby="modules-title">
      <div className="container">
        <div className="section__header">
          <p className="eyebrow">Learning path</p>
          <h2 id="modules-title">Fundamental C++ concepts</h2>
          <p className="section__lead">
            Each module combines explanations, visual simulations, code tracing and short
            exercises.
          </p>
        </div>
        <div className="card-grid">
          {modules.map((module) => (
            <ModuleCard key={module.id} {...module} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default ModulesSection
